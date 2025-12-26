const express = require('express');
const app = express();
const {GoogleOAuthService, FacebookOAuthService} = require('./service');
const cors = require('cors');

require('dotenv').config();

app.use(cors());

app.get('/api/auth/google', async (req, res) => {
  try {
    const code = req.query.code;

    if (!code) {
      return res.status(400).json({message: 'Authorization code missing'});
    }

    const {id_token, access_token} =
      await GoogleOAuthService.getGoogleOAuthTokens(
        process.env.GOOGLE_OAUTH_REDIRECT_URL,
        code
      );

    if (!access_token) {
      throw new Error('Failed to retrieve access token');
    }

    const googleUser = await GoogleOAuthService.getGoogleUser(
      id_token,
      access_token
    );

    if (!googleUser.verified_email) {
      return res.status(403).json({message: 'Google account not verified'});
    }

    res.status(200).json({
      message: 'success',
      data: {
        email: googleUser.email,
        name: googleUser.name,
        picture: googleUser.picture,
      },
    });
  } catch (error) {
    console.error('Google Auth Error:', error.response?.data || error.message);

    res.status(500).json({
      message: 'Failed to authenticate with Google',
      error: error.response?.data?.error || error.message,
    });
  }
});

app.get('/api/auth/facebook', async (req, res) => {
  try {
    const access_token = req.query.access_token;

    const appAccessToken = await FacebookOAuthService.getFacebookOAuthAccess();

    const validateUserToken =
      await FacebookOAuthService.validateUserAccessToken(
        access_token,
        appAccessToken?.access_token
      );

    const facebookUser = await FacebookOAuthService.getUserData(
      validateUserToken?.data?.user_id,
      access_token
    );

    res.status(200).json({
      message: 'success',
      data: {
        email: facebookUser.email,
        name: facebookUser.name,
        picture: facebookUser.picture.data.url,
      },
    });
  } catch (error) {
    console.error(
      'Facebook Auth Error:',
      error.response?.data || error.message
    );

    res.status(500).json({
      message: 'Failed to authenticate with Facebook',
      error: error.response?.data?.error || error.message,
    });
  }
});

app.listen(process.env.APP_PORT, () => {
  console.log('listening at port ' + process.env.APP_PORT);
});
