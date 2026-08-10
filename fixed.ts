import * as functions from "firebase-functions"
import * as admin from "firebase-admin"

admin.initializeApp()
const db = admin.firestore()

interface BookingRequest {
  studentId: string
  teacherId: string
  slot: string // ISO datetime string
  subject: string
}

// Bug fixed : Added 'async' to the function to handle Promise-based Firestore operations.
export const bookSession = functions.https.onCall(
  async (data: BookingRequest, context: functions.https.CallableContext) => {
    // Bug fixed : Added an authentication check before processing the request.
    if (!context.auth) {
      throw new functions.https.HttpsError(
        "unauthenticated",
        "User must be authenticated to book a session.",
      )
    }

    const booking = {
      studentId: data.studentId,
      teacherId: data.teacherId,
      slot: data.slot,
      subject: data.subject,
      status: "confirmed",
      createdAt: new Date(),
    }

    const teacherRef = db.collection("teachers").doc(data.teacherId)

    // Bug fixed : Added 'await' to the Firestore '.get()' call.
    const existing = await teacherRef
      .collection("bookings")
      .where("slot", "==", data.slot)
      .get()

    if (existing.docs.length > 0) {
      return { success: false, message: "Slot already booked" }
    }

    // Bug fixed : Changed the write path to match the read path, and added 'await'.
    await teacherRef.collection("bookings").add(booking)

    return { success: true }
  },
)
