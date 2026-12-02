import { google } from "googleapis";
import { createReadStream } from "node:fs";
import path from 'node:path';

export async function uploadToDrive(filePath) {
  if(!(process.env.GOOGLE_CLIENT_ID &&
    process.env.GOOGLE_CLIENT_SECRET &&
    process.env.GOOGLE_REFRESH_TOKEN &&
    process.env.GOOGLE_DRIVE_FOLDER_ID
  )) {
    throw new Error('Missing credentials');
  }

  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET
  );

  oauth2Client.setCredentials({
    refresh_token: process.env.GOOGLE_REFRESH_TOKEN, 
  });

  const drive = google.drive({
    version: 'v3',
    auth: oauth2Client,
  });

  const res = await drive.files.create({
    requestBody: {
      name: path.basename(filePath),
      parents: [process.env.GOOGLE_DRIVE_FOLDER_ID],
    },
    media: {
      mimeType: 'application/json',
      body: createReadStream(filePath),
    },
    fields: 'id, name, webViewLink'
  });
  console.log(res.data);
  return res.data;
}