# Google OAuth Domain Configuration Fix

## The Problem
The Google OAuth client ID `366738592757-dognmqacb2qt2go0mi4qgo7cerifdc9m` is not configured to allow requests from the domain:
`https://calendar-web-app-1754018887151.chatand.build`

## Solution Steps

### 1. Go to Google Cloud Console
Visit: https://console.developers.google.com/

### 2. Select Your Project
Make sure you're in the correct Google Cloud project that contains the OAuth client ID.

### 3. Navigate to OAuth Configuration
1. Go to **APIs & Services** → **Credentials**
2. Find the OAuth 2.0 Client ID: `366738592757-dognmqacb2qt2go0mi4qgo7cerifdc9m`
3. Click on it to edit

### 4. Add Authorized JavaScript Origins
In the **Authorized JavaScript origins** section, add:
```
https://calendar-web-app-1754018887151.chatand.build
```

### 5. Add Authorized Redirect URIs (if needed)
In the **Authorized redirect URIs** section, add:
```
https://calendar-web-app-1754018887151.chatand.build
https://calendar-web-app-1754018887151.chatand.build/
```

### 6. Save Changes
Click **Save** to apply the changes.

### 7. Wait for Propagation
Google OAuth changes can take a few minutes to propagate. Wait 2-5 minutes before testing.

## Alternative: Create New OAuth Client
If you don't have access to modify the existing client, create a new one:

1. In Google Cloud Console → **APIs & Services** → **Credentials**
2. Click **+ CREATE CREDENTIALS** → **OAuth client ID**
3. Choose **Web application**
4. Add the authorized origins:
   - `https://calendar-web-app-1754018887151.chatand.build`
   - `http://localhost:5173` (for local development)
5. Copy the new Client ID and update the `.env` file

## Required APIs
Make sure these APIs are enabled in your Google Cloud project:
- Google Calendar API
- Google Tasks API

## Testing
After making changes:
1. Wait 2-5 minutes
2. Refresh the page
3. Try the "Force Reinit" button
4. Test the connection

The error should be resolved once the domain is properly authorized.
