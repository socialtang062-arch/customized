import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as fbSignOut,
  onAuthStateChanged,
  type User,
} from 'firebase/auth'
import { firebaseApp } from './firebase'

export const auth = getAuth(firebaseApp)

export async function signIn(email: string, password: string): Promise<User> {
  if (!email || !password) {
    throw new Error('请输入邮箱和密码')
  }
  const cred = await signInWithEmailAndPassword(auth, email, password)
  return cred.user
}

export async function signUp(email: string, password: string): Promise<User> {
  if (!email || !password) {
    throw new Error('请输入邮箱和密码')
  }
  if (password.length < 6) {
    throw new Error('密码至少 6 位')
  }
  const cred = await createUserWithEmailAndPassword(auth, email, password)
  return cred.user
}

export async function signOut() {
  await fbSignOut(auth)
}

export function watchAuth(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback)
}