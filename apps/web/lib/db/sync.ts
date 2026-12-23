// apps/web/lib/db/sync.ts
import { createClient } from '@/lib/supabase/client';
import { CLOUD_NOT_CONFIGURED_MESSAGE } from '@/lib/cloud/config';
import { storage, UserData, Playlist, PlaylistTrack } from '@/lib/storage';
import { Track, Album } from "@bitperfect/shared/api";

interface SyncResult {
  success: boolean;
  message: string;
}

interface DbPlaylist {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  cover_url: string | null;
  tracks_data: PlaylistTrack[] | null;
  color: string | null;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

interface DbFavorite {
  id: string;
  user_id: string;
  type: 'album' | 'track';
  item_id: string;
  item_data: Record<string, unknown> | null;
  created_at: string;
}

interface DbUserSettings {
  user_id: string;
  audio_quality: string;
  settings_json: Record<string, unknown>;
  updated_at: string;
}

interface DbHistoryEntry {
  id: string;
  user_id: string;
  track_id: string;
  track_data: Record<string, unknown>;
}

export async function syncFromCloud(): Promise<SyncResult> {
  let supabase;
  try {
    supabase = createClient();
  } catch {
    return { success: false, message: CLOUD_NOT_CONFIGURED_MESSAGE };
  }
  
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, message: 'Not logged in' };
    }

    const [playlistsResult, favoritesResult, settingsResult, historyResult] = await Promise.allSettled([
      supabase.from('playlists').select('*').eq('user_id', user.id),
      supabase.from('favorites').select('*').eq('user_id', user.id),
      supabase.from('user_settings').select('*').eq('user_id', user.id).single(),
      supabase.from('listening_history').select('*').eq('user_id', user.id).limit(100),
    ]);

    const playlistsData = playlistsResult.status === 'fulfilled' ? playlistsResult.value : { data: null, error: null };
    const favoritesData = favoritesResult.status === 'fulfilled' ? favoritesResult.value : { data: null, error: null };
    const settingsData = settingsResult.status === 'fulfilled' ? settingsResult.value : { data: null, error: null };
    const historyData = historyResult.status === 'fulfilled' ? historyResult.value : { data: null, error: null };

    if (playlistsResult.status === 'rejected') console.error('Playlists fetch error:', playlistsResult.reason);
    if (favoritesResult.status === 'rejected') console.error('Favorites fetch error:', favoritesResult.reason);
    if (settingsResult.status === 'rejected') console.error('Settings fetch error:', settingsResult.reason);
    if (historyResult.status === 'rejected') console.error('History fetch error:', historyResult.reason);

    const localData = storage.load();

    const cloudPlaylists: Playlist[] = (playlistsData.data || []).map((p: DbPlaylist) => ({
      id: p.id,
      name: p.name,
      description: p.description || undefined,
      trackIds: ((p.tracks_data || []) as PlaylistTrack[]).map(t => t.id),
      tracks: (p.tracks_data || []) as PlaylistTrack[],
      coverArt: p.cover_url || undefined,
      color: p.color || undefined,
      createdAt: p.created_at,
      updatedAt: p.updated_at,
    }));

    const cloudLikedTracks: Track[] = (favoritesData.data || [])
      .filter((f: DbFavorite) => f.type === 'track')
      .map((f: DbFavorite) => f.item_data as unknown as Track);

    const cloudSavedAlbums: Album[] = (favoritesData.data || [])
      .filter((f: DbFavorite) => f.type === 'album')
      .map((f: DbFavorite) => f.item_data as unknown as Album);

    const mergedPlaylists = mergePlaylists(localData.playlists, cloudPlaylists);
    const mergedLikedTracks = mergeTracks(localData.likedTracks, cloudLikedTracks);
    const mergedSavedAlbums = mergeAlbums(localData.savedAlbums, cloudSavedAlbums);

    const cloudHistory: Track[] = (historyData.data || [])
      .map((h: DbHistoryEntry) => h.track_data as unknown as Track);

    let mergedSettings = localData.settings;
    if (settingsData.data) {
      const dbSettings = settingsData.data as DbUserSettings;
      mergedSettings = {
        quality: ((dbSettings.audio_quality?.toUpperCase() || 'LOSSLESS') as 'LOW' | 'HIGH' | 'LOSSLESS'),
        ...(dbSettings.settings_json as Record<string, unknown>),
      };
    }

    const mergedData: UserData = {
      likedTracks: mergedLikedTracks,
      history: mergeHistory(localData.history, cloudHistory),
      savedAlbums: mergedSavedAlbums,
      playlists: mergedPlaylists,
      settings: mergedSettings,
    };
    
    storage.save(mergedData);
    return { success: true, message: 'Synced from cloud' };

  } catch (error) {
    console.error('Sync from cloud failed:', error);
    return { success: false, message: error instanceof Error ? error.message : 'Unknown error' };
  }
}

function isValidUUID(id: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(id);
}

export async function syncToCloud(): Promise<SyncResult> {
  let supabase;
  try {
    supabase = createClient();
  } catch {
    return { success: false, message: CLOUD_NOT_CONFIGURED_MESSAGE };
  }
  
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, message: 'Not logged in' };
    }

    const localData = storage.load();

    const playlistRows = localData.playlists.map((p: Playlist) => ({
      id: isValidUUID(p.id) ? p.id : crypto.randomUUID(),
      user_id: user.id,
      name: p.name,
      description: p.description || null,
      cover_url: p.coverArt || null,
      tracks_data: p.tracks as unknown as Record<string, unknown>[],
      color: p.color || null,
      is_public: false,
      updated_at: new Date().toISOString(),
    }));

    if (playlistRows.length > 0) {
      const { error: playlistError } = await supabase
        .from('playlists')
        .upsert(playlistRows, { onConflict: 'id' });
      
      if (playlistError) {
        console.error('Playlist sync error:', playlistError);
        return { success: false, message: playlistError.message };
      }
    }

    // Delete playlists removed locally
    const localPlaylistIds = localData.playlists
      .filter(p => isValidUUID(p.id))
      .map(p => p.id);

    if (localPlaylistIds.length > 0) {
      const { error: deletePlaylistError } = await supabase
        .from('playlists')
        .delete()
        .eq('user_id', user.id)
        .not('id', 'in', `(${localPlaylistIds.join(',')})`);
      if (deletePlaylistError) console.error('Delete playlists error:', deletePlaylistError);
    } else {
      const { error: deletePlaylistError } = await supabase
        .from('playlists')
        .delete()
        .eq('user_id', user.id);
      if (deletePlaylistError) console.error('Delete playlists error:', deletePlaylistError);
    }

    const favoriteRows = localData.likedTracks.map((track: Track) => ({
      user_id: user.id,
      type: 'track' as const,
      item_id: String(track.id),
      item_data: track as unknown as Record<string, unknown>,
      created_at: new Date().toISOString(),
    }));

    if (favoriteRows.length > 0) {
      const { error: favError } = await supabase
        .from('favorites')
        .upsert(favoriteRows, { onConflict: 'user_id,type,item_id' });
      
      if (favError) {
        console.error('Favorite sync error:', favError);
        return { success: false, message: favError.message };
      }
    }

    const albumRows = localData.savedAlbums.map((album: Album) => ({
      user_id: user.id,
      type: 'album' as const,
      item_id: String(album.id),
      item_data: album as unknown as Record<string, unknown>,
      created_at: new Date().toISOString(),
    }));

    if (albumRows.length > 0) {
      const { error: albumError } = await supabase
        .from('favorites')
        .upsert(albumRows, { onConflict: 'user_id,type,item_id' });
      
      if (albumError) {
        console.error('Album sync error:', albumError);
      }
    }

    // Delete track favorites no longer present locally
    const localTrackIds = localData.likedTracks.map(t => String(t.id));
    if (localTrackIds.length > 0) {
      const { error: deleteTrackFavError } = await supabase
        .from('favorites')
        .delete()
        .eq('user_id', user.id)
        .eq('type', 'track')
        .not('item_id', 'in', `(${localTrackIds.join(',')})`);
      if (deleteTrackFavError) console.error('Delete track favorites error:', deleteTrackFavError);
    } else {
      const { error: deleteTrackFavError } = await supabase
        .from('favorites')
        .delete()
        .eq('user_id', user.id)
        .eq('type', 'track');
      if (deleteTrackFavError) console.error('Delete track favorites error:', deleteTrackFavError);
    }

    // Delete album favorites no longer present locally
    const localAlbumIds = localData.savedAlbums.map(a => String(a.id));
    if (localAlbumIds.length > 0) {
      const { error: deleteAlbumFavError } = await supabase
        .from('favorites')
        .delete()
        .eq('user_id', user.id)
        .eq('type', 'album')
        .not('item_id', 'in', `(${localAlbumIds.join(',')})`);
      if (deleteAlbumFavError) console.error('Delete album favorites error:', deleteAlbumFavError);
    } else {
      const { error: deleteAlbumFavError } = await supabase
        .from('favorites')
        .delete()
        .eq('user_id', user.id)
        .eq('type', 'album');
      if (deleteAlbumFavError) console.error('Delete album favorites error:', deleteAlbumFavError);
    }

    // Sync listening history
    const historyRows = localData.history.map((track: Track) => ({
      user_id: user.id,
      track_id: String(track.id),
      track_data: track as unknown as Record<string, unknown>,
    }));

    if (historyRows.length > 0) {
      const { error: historyError } = await supabase
        .from('listening_history')
        .upsert(historyRows, { onConflict: 'user_id,track_id' });

      if (historyError) {
        console.error('History sync error:', historyError);
        // Non-fatal: don't return early
      }
    }

    // Delete history entries no longer present locally
    const localHistoryIds = localData.history.map(t => String(t.id));
    if (localHistoryIds.length > 0) {
      const { error: deleteHistoryError } = await supabase
        .from('listening_history')
        .delete()
        .eq('user_id', user.id)
        .not('track_id', 'in', `(${localHistoryIds.join(',')})`);
      if (deleteHistoryError) console.error('Delete history error:', deleteHistoryError);
    } else {
      const { error: deleteHistoryError } = await supabase
        .from('listening_history')
        .delete()
        .eq('user_id', user.id);
      if (deleteHistoryError) console.error('Delete history error:', deleteHistoryError);
    }

    const qualityValue = (localData.settings.quality || 'LOSSLESS').toUpperCase() as 'LOW' | 'HIGH' | 'LOSSLESS';

    const { error: settingsError } = await supabase
      .from('user_settings')
      .upsert({
        user_id: user.id,
        audio_quality: qualityValue,
        settings_json: localData.settings as unknown as Record<string, unknown>,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id' });

    if (settingsError) {
      console.error('Settings sync error:', settingsError);
    }

    return { success: true, message: 'Synced to cloud' };
  } catch (error) {
    console.error('Sync to cloud failed:', error);
    return { success: false, message: error instanceof Error ? error.message : 'Unknown error' };
  }
}

export async function performSync(): Promise<SyncResult> {
  // Push local state first (including deletions) so cloud reflects current truth.
  // Then pull from cloud to merge in changes from other devices.
  const toCloud = await syncToCloud();
  if (!toCloud.success) {
    return toCloud;
  }
  return await syncFromCloud();
}

function mergePlaylists(local: Playlist[], cloud: Playlist[]): Playlist[] {
  const map = new Map<string, Playlist>();
  
  local.forEach(p => map.set(p.id, p));
  
  cloud.forEach(p => {
    const existing = map.get(p.id);
    if (!existing) {
      map.set(p.id, p);
    } else {
      const localDate = new Date(existing.updatedAt);
      const cloudDate = new Date(p.updatedAt);
      if (cloudDate > localDate) {
        map.set(p.id, p);
      }
    }
  });
  
  return Array.from(map.values());
}

function mergeTracks(local: Track[], cloud: Track[]): Track[] {
  const map = new Map<number, Track>();
  
  local.forEach(t => map.set(t.id, t));
  
  cloud.forEach(t => {
    if (!map.has(t.id)) {
      map.set(t.id, t);
    }
  });
  
  return Array.from(map.values());
}

function mergeAlbums(local: Album[], cloud: Album[]): Album[] {
  const map = new Map<number, Album>();
  
  local.forEach(a => map.set(a.id, a));
  
  cloud.forEach(a => {
    if (!map.has(a.id)) {
      map.set(a.id, a);
    }
  });
  
  return Array.from(map.values());
}

function mergeHistory(local: Track[], cloud: Track[]): Track[] {
  const map = new Map<number, Track>();
  local.forEach(t => map.set(t.id, t));
  cloud.forEach(t => {
    if (!map.has(t.id)) {
      map.set(t.id, t);
    }
  });
  return Array.from(map.values()).slice(0, 100);
}
