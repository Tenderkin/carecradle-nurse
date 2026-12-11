// Profile changes the care team approved are saved to her profile on the sign-in server (EXPO_PUBLIC_URL) by her own
// app, since only her sign-in may change it. Runs when the app opens and comes back to the front (app/(tabs)/_layout.jsx)
// and when My Profile opens. Nothing happens unless the latest change is approved and not saved yet.
import * as FileSystem from 'expo-file-system/legacy';
import { AxiosServices } from './api';
import { changeFileRequest, getProfileChange, profileChangeApplied } from './cradlewell';

export const PROFILE_FIELDS = ['fullName', 'email', 'gender', 'dob', 'qualification', 'specialization', 'experience', 'address'];

// A photo or document she sent with the change, copied from the nurse server to the phone for the upload.
async function download(file, i) {
    const { url, headers } = await changeFileRequest(file.url);
    const to = `${FileSystem.cacheDirectory}profile-change-${Date.now()}-${i}-${file.name.replace(/[^\w.-]/g, '_')}`;
    const r = await FileSystem.downloadAsync(url, to, { headers });
    if (r.status !== 200) throw new Error('Could not get the file you sent with your changes.');
    return { uri: r.uri, type: file.type, name: file.name };
}

async function run() {
    const { state, change } = await getProfileChange();
    if (state !== 'approved') return false;
    // What the change does not touch (Aadhaar, working hours, time slot, documents she kept) comes from her profile now.
    const cur = (await AxiosServices.request('/nurse/get-nurse', 'GET'))?.data?.profile ?? {};
    const form = new FormData();
    for (const k of PROFILE_FIELDS) form.append(k, change.after.fields[k] ?? '');
    form.append('aadhaarNumber', cur.aadhaarNumber ?? '');
    form.append('preferredWorkingHours', cur.preferredWorkingHours ?? '');
    form.append('time', cur.time ?? '');
    if (change.after.photo) form.append('image', await download(change.after.photo, 'photo'));
    const docs = change.after.documents
        ? await Promise.all(change.after.documents.map((d, i) => download(d, i)))
        : (cur.document ?? []).map((p, i) => ({ uri: `${process.env.EXPO_PUBLIC_URL}${p}`, type: 'application/pdf', name: p.split('/').pop() || `doc_${i}.pdf` }));
    docs.forEach((d) => form.append('document', d));
    const res = await AxiosServices.request('/nurse/edit-nurse-profile', 'PUT', form);
    if (res?.status !== 200) throw new Error('Could not save your profile.');
    await profileChangeApplied(change.id);
    return true;
}

// true when an approved change was saved just now. One run at a time.
let running = null;
export function applyApprovedChange() {
    running ??= run().finally(() => { running = null; });
    return running;
}
