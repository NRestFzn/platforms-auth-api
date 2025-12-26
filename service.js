const axios = require('axios');

const GoogleOAuthService = {
  getGoogleOAuthTokens: async (redirect_uri, code) => {
    const url = 'https://oauth2.googleapis.com/token';
    const values = {
      code,
      client_id: process.env.GOOGLE_OAUTH_CLIENT_ID,
      client_secret: process.env.GOOGLE_OAUTH_CLIENT_SECRET,
      redirect_uri,
      grant_type: 'authorization_code',
    };

    const {data} = await axios.post(url, values, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });

    return data;
  },

  getGoogleUser: async (id_token, access_token) => {
    const {data} = await axios.get(
      `https://www.googleapis.com/oauth2/v1/userinfo?alt=json&access_token=${access_token}`,
      {
        headers: {
          Authorization: `Bearer ${access_token}`,
        },
      }
    );

    return data;
  },
};

const FacebookOAuthService = {
  getFacebookOAuthAccess: async () => {
    const url = 'https://graph.facebook.com/oauth/access_token?';
    const values = {
      client_id: process.env.FACEBOOK_OAUTH_APP_ID,
      client_secret: process.env.FACEBOOK_OAUTH_APP_SECRET,
      grant_type: 'client_credentials',
    };

    const valuesToString = Object.keys(values)
      .map(
        (key) => `${encodeURIComponent(key)}=${encodeURIComponent(values[key])}`
      )
      .join('&');

    try {
      const res = await axios.get(url + valuesToString);
      return res.data;
    } catch (error) {
      return error;
    }
  },
  validateUserAccessToken: async (userAccessToken, appAccessToken) => {
    const url = 'https://graph.facebook.com/debug_token?';
    const values = {
      input_token: userAccessToken,
      access_token: appAccessToken,
    };

    const valuesToString = Object.keys(values)
      .map(
        (key) => `${encodeURIComponent(key)}=${encodeURIComponent(values[key])}`
      )
      .join('&');

    try {
      const res = await axios.get(url + valuesToString);
      return res.data;
    } catch (error) {
      return error;
    }
  },
  getUserData: async (user_id, access_token) => {
    const url = `https://graph.facebook.com/${user_id}?`;
    const values = {
      access_token: access_token,
      fields: 'email, name, gender, birthday, picture',
    };

    const valuesToString = Object.keys(values)
      .map(
        (key) => `${encodeURIComponent(key)}=${encodeURIComponent(values[key])}`
      )
      .join('&');

    try {
      const res = await axios.get(url + valuesToString);
      return res.data;
    } catch (error) {
      return error;
    }
  },
};

module.exports = {GoogleOAuthService, FacebookOAuthService};
