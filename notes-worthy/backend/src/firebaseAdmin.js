import admin from "firebase-admin";
import dotenv from "dotenv";

dotenv.config();

if (!admin.apps.length) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert(
        JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
      ),
    });
  } catch (error) {
    console.error("Firebase Admin Initialization Error:", error);
    process.exit(1);
  }
}

export const db = admin.firestore();
export const auth = admin.auth();

export default admin;