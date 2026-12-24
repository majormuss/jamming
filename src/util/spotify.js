// ARROW 1  spotify.js -> login desk   no token, go log in
// ARROW 2  login desk -> spotify.js   here's a code
// ARROW 3  spotify.js -> login desk   code + secret, trade for token
// ARROW 4  login desk -> spotify.js   here's your token
// ARROW 5  spotify.js -> music data   ask for data, show token
// ARROW 6  music data -> spotify.js   here's the data


// ##################################################################
// ##                                                              ##
// ##   PART 1: TALKS TO THE LOGIN DESK  (arrows 1 to 4)           ##
// ##   accounts.spotify.com                                       ##
// ##                                                              ##
// ##################################################################

const clientId = '69457ff66b46441e838a809bd6a7b1a2';
const redirectUri = window.location.origin + '/';
const scopes = 'playlist-modify-public playlist-modify-private playlist-read-private';

let accessToken = null;
let tokenExpiresAt = 0;
let tokenRequest = null;

function randomString(length) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const values = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(values, (v) => chars[v % chars.length]).join('');
}

async function makeChallenge(verifier) {
  const data = new TextEncoder().encode(verifier);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return btoa(String.fromCharCode(...new Uint8Array(hash)))
    .replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

const Spotify = {
  async getAccessToken() {
    // already have a fresh token: no arrows
    if (accessToken && Date.now() < tokenExpiresAt) return accessToken;

    // ARROW 2 (just arrived back with ?code=)
    const code = new URLSearchParams(window.location.search).get('code');
    if (code) {

      // ARROW 3
      if (!tokenRequest) {
        tokenRequest = fetch('https://accounts.spotify.com/api/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            client_id: clientId,
            grant_type: 'authorization_code',
            code: code,
            redirect_uri: redirectUri,
            code_verifier: localStorage.getItem('code_verifier'),
          }),
        }).then((response) => response.json());
      }

      // ARROW 4
      const data = await tokenRequest;
      window.history.replaceState({}, document.title, '/');
      if (data.access_token) {
        accessToken = data.access_token;
        tokenExpiresAt = Date.now() + data.expires_in * 1000;
        return accessToken;
      }
      console.log('Token problem:', data);
    }

    // ARROW 1
    const verifier = randomString(64);
    localStorage.setItem('code_verifier', verifier);
    const params = new URLSearchParams({
      client_id: clientId,
      response_type: 'code',
      redirect_uri: redirectUri,
      scope: scopes,
      code_challenge_method: 'S256',
      code_challenge: await makeChallenge(verifier),
    });
    window.location = 'https://accounts.spotify.com/authorize?' + params;
  },


  // ##################################################################
  // ##                                                              ##
  // ##   PART 2: TALKS TO MUSIC DATA  (arrows 5 and 6)              ##
  // ##   api.spotify.com                                            ##
  // ##                                                              ##
  // ##################################################################

  // ---------------- search (called by App) ----------------
  async search(term) {
    const token = await Spotify.getAccessToken();

    // ARROW 5
    const response = await fetch(
      `https://api.spotify.com/v1/search?type=track&q=${term}&limit=10`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    // ARROW 6
    const data = await response.json();

    return data.tracks.items.map((item) => ({
      trackName: item.name,
      artist: item.artists[0].name,
      album: item.album.name,
      id: item.id,
      uri: item.uri,
    }));
  },

  // ---------------- savePlaylist (called by App) ----------------
  async savePlaylist(name, trackUris, playlistId) {
    if (name === '' || trackUris.length === 0) {
      return;
    }

    const token = await Spotify.getAccessToken();
    const headers = {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    };

    if (playlistId) {
      // ARROW 5, trip 1: rename
      await fetch(`https://api.spotify.com/v1/playlists/${playlistId}`, {
        method: 'PUT',
        headers: headers,
        body: JSON.stringify({ name: name }),
      });

      // ARROW 5, trip 2: swap tracks
      const addResponse = await fetch(`https://api.spotify.com/v1/playlists/${playlistId}/items`, {
        method: 'PUT',
        headers: headers,
        body: JSON.stringify({ uris: trackUris }),
      });

    } else {
      // ARROW 5, trip 1: create
      const createResponse = await fetch('https://api.spotify.com/v1/me/playlists', {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({ name: name }),
      });

      // ARROW 6, trip 1
      const playlist = await createResponse.json();

      // ARROW 5, trip 2: add tracks
      const addResponse = await fetch(`https://api.spotify.com/v1/playlists/${playlist.id}/items`, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({ uris: trackUris }),
      });
    }
  },

  // ---------------- getUserPlaylists (called by PL) ----------------
  async getUserPlaylists() {
    const token = await Spotify.getAccessToken();
    const headers = {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    };

    // ARROW 5
    const createResponse = await fetch('https://api.spotify.com/v1/me/playlists', {
      method: 'GET',
      headers: headers,
    });

    // ARROW 6
    const data = await createResponse.json();

    return data.items.map((item) => ({
      name: item.name,
      id: item.id,
    }));
  },

  // ---------------- getPlaylist (called by App) ----------------
  async getPlaylist(id) {
    const token = await Spotify.getAccessToken();
    const headers = {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    };

    // ARROW 5
    const createResponse = await fetch(`https://api.spotify.com/v1/playlists/${id}`, {
      method: 'GET',
      headers: headers,
    });

    // ARROW 6
    const data = await createResponse.json();

    return {
      name: data.name,
      tracks: data.items.items.map((entry) => ({
        trackName: entry.item.name,
        artist: entry.item.artists[0].name,
        album: entry.item.album.name,
        id: entry.item.id,
        uri: entry.item.uri,
      })),
    };
  },
};

export default Spotify;