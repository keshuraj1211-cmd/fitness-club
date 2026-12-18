import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from './firebase';

export interface EnquiryPayload {
  fullName: string;
  mobile: string;
  email: string;
  course: string;
  message: string;
}

export async function submitPublicEnquiry(
  payload: EnquiryPayload
): Promise<{ ok: boolean; id?: string; error?: string }> {
  const cleanName = payload.fullName.trim().slice(0, 100);
  const cleanMobile = payload.mobile.replace(/\D/g, '');
  const cleanEmail = payload.email.trim().slice(0, 160);
  const cleanCourse = payload.course.trim().slice(0, 120) || 'General Fitness';
  const cleanMessage = payload.message.trim().slice(0, 1000);

  let generatedId = `FC-${Date.now().toString(36).toUpperCase()}`;
  let serverSaved = false;
  let serverError = '';

  try {
    const res = await fetch('/api/enquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: cleanName,
        mobile: cleanMobile,
        email: cleanEmail,
        course: cleanCourse,
        message: cleanMessage,
      }),
    });
    const data = (await res.json().catch(() => null)) as {
      ok?: boolean;
      id?: string;
      error?: string;
    } | null;
    if (res.ok && data?.ok && data.id) {
      generatedId = data.id;
      serverSaved = true;
    } else if (data?.error) {
      serverError = data.error;
      if (res.status === 400) {
        return { ok: false, error: data.error };
      }
    }
  } catch {
    // Fallback to Firestore persistence
  }

  let cloudSaved = false;
  try {
    await setDoc(doc(db, 'enquiries', generatedId), {
      fullName: cleanName,
      mobile: cleanMobile,
      email: cleanEmail,
      course: cleanCourse,
      message: cleanMessage,
      createdAt: serverTimestamp(),
    });
    cloudSaved = true;
  } catch (err) {
    console.warn('Firestore enquiry save notice:', err);
  }

  if (!serverSaved && !cloudSaved) {
    return { ok: false, error: serverError || 'Unable to submit enquiry right now.' };
  }

  return { ok: true, id: generatedId };
}
