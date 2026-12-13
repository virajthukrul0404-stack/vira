interface SpotifyTokenResponse {
  access_token?: string;
}

interface SpotifyArtist {
  name: string;
}

interface SpotifyTrack {
  name: string;
  artists: SpotifyArtist[];
  album: {
    name: string;
    images: { url: string }[];
  };
  external_urls: {
    spotify: string;
  };
}

interface SpotifyCurrentlyPlayingResponse {
  is_playing: boolean;
  item: SpotifyTrack | null;
}

interface SpotifyRecentlyPlayedResponse {
  items: { track: SpotifyTrack }[];
}

export default async function handler(
  _req: unknown,
  res: {
    setHeader: (name: string, value: string) => void;
    status: (code: number) => { json: (body: unknown) => void };
  }
) {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  const refreshToken = process.env.SPOTIFY_REFRESH_TOKEN;

  res.setHeader("Cache-Control", "public, s-maxage=30, stale-while-revalidate=60");

  if (!clientId || !clientSecret || !refreshToken) {
    return res.status(200).json({ configured: false, isPlaying: false });
  }

  try {
    const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
    const tokenRes = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        Authorization: `Basic ${basic}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: refreshToken,
      }),
    });

    if (!tokenRes.ok) {
      return res.status(200).json({ configured: false, isPlaying: false });
    }

    const tokenJson = (await tokenRes.json()) as SpotifyTokenResponse;
    if (!tokenJson.access_token) {
      return res.status(200).json({ configured: false, isPlaying: false });
    }

    const authHeaders = {
      Authorization: `Bearer ${tokenJson.access_token}`,
    };

    const nowRes = await fetch(
      "https://api.spotify.com/v1/me/player/currently-playing",
      { headers: authHeaders }
    );

    if (nowRes.status === 200) {
      const nowData = (await nowRes.json()) as SpotifyCurrentlyPlayingResponse;
      if (nowData.item) {
        return res.status(200).json({
          configured: true,
          isPlaying: nowData.is_playing,
          title: nowData.item.name,
          artist: nowData.item.artists.map((a) => a.name).join(", "),
          album: nowData.item.album.name,
          albumImageUrl: nowData.item.album.images[0]?.url ?? null,
          songUrl: nowData.item.external_urls.spotify,
        });
      }
    }

    const recentRes = await fetch(
      "https://api.spotify.com/v1/me/player/recently-played?limit=1",
      { headers: authHeaders }
    );

    if (recentRes.ok) {
      const recentData = (await recentRes.json()) as SpotifyRecentlyPlayedResponse;
      const track = recentData.items?.[0]?.track;
      if (track) {
        return res.status(200).json({
          configured: true,
          isPlaying: false,
          title: track.name,
          artist: track.artists.map((a) => a.name).join(", "),
          album: track.album.name,
          albumImageUrl: track.album.images[0]?.url ?? null,
          songUrl: track.external_urls.spotify,
        });
      }
    }

    return res.status(200).json({ configured: false, isPlaying: false });
  } catch {
    return res.status(200).json({ configured: false, isPlaying: false });
  }
}
