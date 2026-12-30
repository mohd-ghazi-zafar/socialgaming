import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  LayoutDashboard,
  Users,
  Flag,
  Radio,
  Image as ImageIcon,
  ShoppingBag,
  Shield,
  LogOut,
  ArrowLeft,
  RefreshCw,
  Search,
  Ban,
  CheckCircle2,
  Trash2,
  Plus,
  X,
  Sun,
  Moon,
  Loader2,
  AlertTriangle,
  Power,
  Upload,
  Coins,
} from 'lucide-react'
import { useTheme } from '../services/themeContext'
import { getChatSocket } from '../services/chatSocket'
import {
  adminChangeUserRoleApi,
  adminCreateBannerApi,
  adminCreateProductApi,
  adminDeleteBannerApi,
  adminDeleteProductApi,
  adminDeleteReportApi,
  adminDeleteRoomApi,
  adminEditBannerApi,
  adminGetAllProductsApi,
  adminGetAllReportsApi,
  adminGetAllRoomsApi,
  adminGetAllUsersApi,
  adminToggleUserBanApi,
  adminUpdateProductApi,
  adminUpdateReportStatusApi,
  adminUpdateRoomApi,
  createBankCoinApi,
  deleteBankEntryApi,
  getActiveCoinRatesApi,
  getAllBankEntriesApi,
  getAllBannersApi,
  getCentralDepositApi,
  getCentralDepositValuationApi,
  getCoinRateHistoryApi,
  setCoinRateApi,
  adminApproveRejectTeamApi,
  adminDeleteTeamMemberApi,
  adminGetTeamMembersApi,
  adminTeamLoginApi,
  adminTeamSignupApi,
  getAdminTeamMeApi,
  getStoredAuth,
  getTeamMeApi,
  loginWithUniqueId,
  normalizeImageUrl,
  parseJwt,
  teamLoginApi,
  teamSignupApi,
} from '../services/api'
import { formatBytes, MAX_TOTAL_UPLOAD_BYTES, prepareProductMediaFiles } from '../utils/mediaCompressor'

type AdminTab = 'overview' | 'users' | 'team' | 'reports' | 'rooms' | 'banners' | 'products' | 'bank'

interface ProductFormState {
  product_uid?: string
  name: string
  category: string
  country: string
  product_type: 'physical' | 'digital'
  description: string
  quantity: string
  currency: string
  price: string
  discount: string
  discount_type: 'flat' | 'percent'
  is_active: boolean
  replace_media: boolean
  files: File[]
  previews: { url: string; isVideo: boolean }[]
}

const EMPTY_PRODUCT_FORM: ProductFormState = {
  name: '',
  category: '',
  country: 'Saudi Arabia',
  product_type: 'physical',
  description: '',
  quantity: '1',
  currency: 'USD',
  price: '',
  discount: '0',
  discount_type: 'percent',
  is_active: true,
  replace_media: false,
  files: [],
  previews: [],
}

interface BannerFormState {
  id?: number | string
  title: string
  position: string
  redirect_url: string
  is_active: boolean
  file: File | null
  preview: string | null
}

const EMPTY_BANNER_FORM: BannerFormState = {
  title: '',
  position: 'home_top',
  redirect_url: '',
  is_active: true,
  file: null,
  preview: null,
}

const ADMIN_AUTH_KEY = 'uada_admin_auth'

export const AdminDashboardPage: React.FC = () => {
  const { isDark, toggleTheme } = useTheme()

  // Dedicated Admin Auth (uses sessionStorage so it won't disturb your normal app session)
  const [auth, setAuth] = useState<{ token: string; user: any } | null>(() => {
    try {
      const raw = sessionStorage.getItem(ADMIN_AUTH_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (parsed?.token) return { token: parsed.token, user: parsed.user }
      }
    } catch { }
    const stored = getStoredAuth()
    if (stored?.token) {
      const role = stored.user?.role || parseJwt(stored.token)?.role
      if (role === 'admin') return { token: stored.token, user: stored.user }
    }
    return null
  })
  const [loginMode, setLoginMode] = useState<'admin_login' | 'admin_signup' | 'team_login' | 'team_signup'>('admin_login')
  const [loginId, setLoginId] = useState('')
  const [loginPass, setLoginPass] = useState('')
  const [regName, setRegName] = useState('')
  const [regEmail, setRegEmail] = useState('')
  const [regPhone, setRegPhone] = useState('')
  const [regPass, setRegPass] = useState('')
  const [regConfirmPass, setRegConfirmPass] = useState('')
  const [teamRole, setTeamRole] = useState<'agent' | 'support' | 'management'>('agent')
  const [teamCountry, setTeamCountry] = useState('')
  const [teamHometown, setTeamHometown] = useState('')
  const [teamTribe, setTeamTribe] = useState('')
  const [teamProfileFile, setTeamProfileFile] = useState<File | null>(null)
  const [loginNotice, setLoginNotice] = useState<string | null>(null)
  const [loginBusy, setLoginBusy] = useState(false)
  const [loginError, setLoginError] = useState<string | null>(null)
  const [teamProfile, setTeamProfile] = useState<any | null>(null)

  const jwtRole = useMemo(() => {
    if (!auth?.token) return null
    return auth.user?.role || parseJwt(auth.token)?.role || null
  }, [auth])

  // Data
  const [tab, setTab] = useState<AdminTab>('overview')
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  const [users, setUsers] = useState<any[]>([])
  const [reports, setReports] = useState<any[]>([])
  const [rooms, setRooms] = useState<any[]>([])
  const [banners, setBanners] = useState<any[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [teamMembers, setTeamMembers] = useState<any[]>([])
  const [teamLoading, setTeamLoading] = useState(false)
  const [teamFilterRole, setTeamFilterRole] = useState<'all' | 'agent' | 'support' | 'management'>('all')
  const [teamFilterStatus, setTeamFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all')

  // Filters
  const [userSearch, setUserSearch] = useState('')
  const [userRoleFilter, setUserRoleFilter] = useState<'all' | 'user' | 'agent' | 'support' | 'admin'>('all')
  const [roomSearch, setRoomSearch] = useState('')
  const [productSearch, setProductSearch] = useState('')
  const [reportFilter, setReportFilter] = useState<'all' | 'pending' | 'resolved' | 'dismissed'>('all')

  // Banner modal
  const [bannerModalOpen, setBannerModalOpen] = useState(false)
  const [bannerForm, setBannerForm] = useState<BannerFormState>(EMPTY_BANNER_FORM)
  const [bannerSaving, setBannerSaving] = useState(false)

  // Product modal
  const [productModalOpen, setProductModalOpen] = useState(false)
  const [productForm, setProductForm] = useState<ProductFormState>(EMPTY_PRODUCT_FORM)
  const [productSaving, setProductSaving] = useState(false)
  const [productUploadStatus, setProductUploadStatus] = useState<string | null>(null)

  // Bank / Coins state (2-stage: generation/deposit + separate rates/valuation)
  const [bankBalance, setBankBalance] = useState<any | null>(null)
  const [bankValuation, setBankValuation] = useState<any | null>(null)
  const [bankEntries, setBankEntries] = useState<any[]>([])
  const [bankRates, setBankRates] = useState<any[]>([])
  const [bankRateHistory, setBankRateHistory] = useState<any[]>([])
  const [bankLoading, setBankLoading] = useState(false)
  const [bankLedgerMissing, setBankLedgerMissing] = useState(false)
  const [bankCoinType, setBankCoinType] = useState<'gold' | 'silver'>('gold')
  const [bankCoinQty, setBankCoinQty] = useState('')
  const [bankNote, setBankNote] = useState('')
  const [bankCreating, setBankCreating] = useState(false)
  // Stage 2: separate rate form
  const [rateCoinType, setRateCoinType] = useState<'gold' | 'silver'>('gold')
  const [rateCurrency, setRateCurrency] = useState('SAR')
  const [rateValue, setRateValue] = useState('')
  const [rateNote, setRateNote] = useState('')
  const [rateSaving, setRateSaving] = useState(false)
  const [bankFilterCoinType, setBankFilterCoinType] = useState<'gold' | 'silver'>('gold')

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2500)
  }, [])

  const loadAll = useCallback(async () => {
    if (!auth?.token) return
    setLoading(true)
    setErrorMsg(null)
    try {
      const [uRes, rRes, rmRes, bRes, pRes] = await Promise.allSettled([
        adminGetAllUsersApi(auth.token),
        adminGetAllReportsApi(auth.token),
        adminGetAllRoomsApi(auth.token),
        getAllBannersApi(auth.token),
        adminGetAllProductsApi(auth.token, { limit: 100 }),
      ])

      const errors: string[] = []
      if (uRes.status === 'fulfilled') {
        const list = uRes.value?.users || uRes.value?.data || (Array.isArray(uRes.value) ? uRes.value : [])
        setUsers(Array.isArray(list) ? list : [])
      } else {
        errors.push(`Users: ${uRes.reason?.message || 'forbidden'}`)
      }

      if (rRes.status === 'fulfilled') {
        const list = rRes.value?.reports || rRes.value?.data || (Array.isArray(rRes.value) ? rRes.value : [])
        setReports(Array.isArray(list) ? list : [])
      } else {
        errors.push(`Reports: ${rRes.reason?.message || 'forbidden'}`)
      }

      if (rmRes.status === 'fulfilled') {
        const list = rmRes.value?.rooms || rmRes.value?.data || (Array.isArray(rmRes.value) ? rmRes.value : [])
        setRooms(Array.isArray(list) ? list : [])
      } else {
        errors.push(`Rooms: ${rmRes.reason?.message || 'forbidden'}`)
      }

      if (bRes.status === 'fulfilled') {
        const list = bRes.value?.banners || bRes.value?.data || (Array.isArray(bRes.value) ? bRes.value : [])
        setBanners(Array.isArray(list) ? list : [])
      } else {
        errors.push(`Banners: ${bRes.reason?.message || 'failed'}`)
      }

      if (pRes.status === 'fulfilled') {
        const list = pRes.value?.products || pRes.value?.data || (Array.isArray(pRes.value) ? pRes.value : [])
        setProducts(Array.isArray(list) ? list : [])
      } else {
        errors.push(`Products: ${pRes.reason?.message || 'failed'}`)
      }

      if (errors.length > 0) setErrorMsg(errors.join(' · '))
    } finally {
      setLoading(false)
    }
  }, [auth?.token])

  const loadBank = useCallback(async () => {
    if (!auth?.token) return
    setBankLoading(true)
    try {
      const [depRes, listRes, ratesRes, histRes, valRes] = await Promise.allSettled([
        getCentralDepositApi(auth.token),
        getAllBankEntriesApi(auth.token, { limit: 100 }),
        getActiveCoinRatesApi(auth.token),
        getCoinRateHistoryApi(auth.token, { limit: 30 }),
        getCentralDepositValuationApi(rateCurrency || 'SAR', auth.token),
      ])
      let any404 = false
      if (depRes.status === 'fulfilled') {
        setBankBalance(depRes.value?.data || depRes.value || null)
      } else if (depRes.reason?.status === 404) {
        any404 = true
      }
      if (listRes.status === 'fulfilled') {
        const list = listRes.value?.data || listRes.value?.entries || (Array.isArray(listRes.value) ? listRes.value : [])
        setBankEntries(Array.isArray(list) ? list : [])
        setBankLedgerMissing(false)
      } else {
        if (listRes.reason?.status === 404) any404 = true
        setBankLedgerMissing(any404)
      }
      if (ratesRes.status === 'fulfilled') {
        const rList = ratesRes.value?.data || ratesRes.value?.rates || []
        setBankRates(Array.isArray(rList) ? rList : [])
      }
      if (histRes.status === 'fulfilled') {
        const hList = histRes.value?.data || histRes.value?.history || []
        setBankRateHistory(Array.isArray(hList) ? hList : [])
      }
      if (valRes.status === 'fulfilled') {
        setBankValuation(valRes.value?.data || valRes.value || null)
      }
    } finally {
      setBankLoading(false)
    }
  }, [auth?.token, rateCurrency])

  const loadTeamMembers = useCallback(async () => {
    if (!auth?.token) return
    setTeamLoading(true)
    try {
      const res: any = await adminGetTeamMembersApi(auth.token)
      const list = res?.members || res?.data || []
      setTeamMembers(Array.isArray(list) ? list : [])
    } catch {
      setTeamMembers([])
    } finally {
      setTeamLoading(false)
    }
  }, [auth?.token])

  useEffect(() => {
    if (!auth?.token) return
    const role = String(auth.user?.role || parseJwt(auth.token)?.role || '').toLowerCase()
    if (role === 'admin') {
      loadAll()
      loadBank()
      loadTeamMembers()
      getAdminTeamMeApi(auth.token)
        .then((res: any) => {
          if (res?.admin) {
            setAuth((prev) => (prev ? { ...prev, user: { ...prev.user, ...res.admin } } : prev))
          }
        })
        .catch(() => {})
    } else if (['agent', 'support', 'management'].includes(role)) {
      getTeamMeApi(auth.token)
        .then((res: any) => setTeamProfile(res?.member || res?.data || null))
        .catch(() => {})
    }
  }, [auth?.token, loadAll, loadBank, loadTeamMembers])

  // Real-time Socket.IO updates for Bank coin entries, central deposit & rates
  useEffect(() => {
    if (!auth?.token) return
    const socket = getChatSocket(auth.user?.id)
    const onDeposit = (deposit: any) => {
      if (deposit) setBankBalance(deposit)
    }
    const onCreated = (entry: any) => {
      if (!entry?.bank_uid) return
      setBankEntries((prev) => {
        if (prev.some((x) => x.bank_uid === entry.bank_uid)) return prev
        return [entry, ...prev]
      })
    }
    const onUpdated = (entry: any) => {
      if (!entry?.bank_uid) return
      setBankEntries((prev) => prev.map((x) => (x.bank_uid === entry.bank_uid ? entry : x)))
    }
    const onDeleted = (payload: any) => {
      const uid = payload?.bank_uid
      if (!uid) return
      setBankEntries((prev) => prev.filter((x) => x.bank_uid !== uid))
    }
    const onRateUpdated = () => {
      loadBank()
    }
    socket.on('central_deposit_updated', onDeposit)
    socket.on('bank_total_balance_updated', onDeposit)
    socket.on('bank_entry_created', onCreated)
    socket.on('bank_entry_updated', onUpdated)
    socket.on('bank_entry_deleted', onDeleted)
    socket.on('coin_rate_updated', onRateUpdated)
    return () => {
      socket.off('central_deposit_updated', onDeposit)
      socket.off('bank_total_balance_updated', onDeposit)
      socket.off('bank_entry_created', onCreated)
      socket.off('bank_entry_updated', onUpdated)
      socket.off('bank_entry_deleted', onDeleted)
      socket.off('coin_rate_updated', onRateUpdated)
    }
  }, [auth?.token, auth?.user?.id, loadBank])

  const handleCreateBankCoin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!auth?.token) return
    const coinNum = Number(bankCoinQty)
    if (!Number.isSafeInteger(coinNum) || coinNum <= 0) {
      showToast('Coins must be a positive whole number')
      return
    }
    setBankCreating(true)
    try {
      const res: any = await createBankCoinApi(
        {
          coin_type: bankCoinType,
          coin: coinNum,
          note: bankNote.trim() || undefined,
        },
        auth.token
      )
      const entry = res?.data?.entry || res?.data || res
      const centralDeposit = res?.data?.central_deposit
      if (centralDeposit) setBankBalance(centralDeposit)
      if (entry?.bank_uid) {
        setBankEntries((prev) =>
          prev.some((x) => x.bank_uid === entry.bank_uid) ? prev : [entry, ...prev]
        )
      }
      setBankCoinQty('')
      setBankNote('')
      showToast(`Generated ${coinNum.toLocaleString()} ${bankCoinType} coins (${entry?.bank_uid || 'OK'})`)
      loadBank()
    } catch (err: any) {
      showToast(err?.message || 'Failed to generate coins')
    } finally {
      setBankCreating(false)
    }
  }

  const handleSaveCoinRate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!auth?.token) return
    const rNum = Number(rateValue)
    if (!Number.isFinite(rNum) || rNum <= 0) {
      showToast('Rate per coin must be a positive number')
      return
    }
    setRateSaving(true)
    try {
      await setCoinRateApi(
        {
          coin_type: rateCoinType,
          currency: rateCurrency.trim().toUpperCase() || 'SAR',
          rate_per_coin: rNum,
          note: rateNote.trim() || undefined,
        },
        auth.token
      )
      setRateValue('')
      setRateNote('')
      showToast(`Updated ${rateCoinType} rate to ${rNum} ${rateCurrency.trim().toUpperCase() || 'SAR'}`)
      loadBank()
    } catch (err: any) {
      showToast(err?.message || 'Failed to update coin rate')
    } finally {
      setRateSaving(false)
    }
  }

  const handleDeleteBankEntry = async (bankUid: string) => {
    if (!auth?.token) return
    if (!window.confirm(`Delete bank entry "${bankUid}"?`)) return
    try {
      await deleteBankEntryApi(bankUid, auth.token)
      setBankEntries((prev) => prev.filter((x) => x.bank_uid !== bankUid))
      showToast(`Deleted ${bankUid}`)
    } catch (err: any) {
      showToast(err?.message || 'Delete route not available yet')
    }
  }

  const handleApproveTeam = async (memberId: number | string, name?: string) => {
    if (!auth?.token) return
    try {
      const res: any = await adminApproveRejectTeamApi(memberId, 'approved', undefined, auth.token)
      const updated = res?.member
      setTeamMembers((prev) =>
        prev.map((m) => (String(m.id) === String(memberId) || m.team_uid === memberId ? (updated || { ...m, approval_status: 'approved' }) : m))
      )
      showToast(`Approved ${name || memberId}`)
    } catch (err: any) {
      showToast(err?.message || 'Failed to approve team member')
    }
  }

  const handleRejectTeam = async (memberId: number | string, name?: string) => {
    if (!auth?.token) return
    const reason = window.prompt(`Optional rejection reason for "${name || memberId}":`, '')
    if (reason === null) return
    try {
      const res: any = await adminApproveRejectTeamApi(memberId, 'rejected', reason.trim() || undefined, auth.token)
      const updated = res?.member
      setTeamMembers((prev) =>
        prev.map((m) => (String(m.id) === String(memberId) || m.team_uid === memberId ? (updated || { ...m, approval_status: 'rejected', rejection_reason: reason.trim() }) : m))
      )
      showToast(`Rejected ${name || memberId}`)
    } catch (err: any) {
      showToast(err?.message || 'Failed to reject team member')
    }
  }

  const handleDeleteTeam = async (memberId: number | string, name?: string) => {
    if (!auth?.token) return
    if (!window.confirm(`Delete team member "${name || memberId}"?`)) return
    try {
      await adminDeleteTeamMemberApi(memberId, auth.token)
      setTeamMembers((prev) => prev.filter((m) => String(m.id) !== String(memberId) && m.team_uid !== memberId))
      showToast(`Deleted ${name || memberId}`)
    } catch (err: any) {
      showToast(err?.message || 'Failed to delete team member')
    }
  }

  // Auth handler for /api/adminteam (Admin Login/Signup & Team Login/Signup — no OTP)
  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoginBusy(true)
    setLoginError(null)
    setLoginNotice(null)
    try {
      if (loginMode === 'admin_login') {
        if (!loginId.trim() || !loginPass.trim()) throw new Error('Enter email/phone/admin ID and password')
        let res: any
        try {
          res = await adminTeamLoginApi(loginId.trim(), loginPass.trim())
        } catch (err: any) {
          // Fallback to legacy user-table login if admin was created before /api/adminteam
          if (err?.status === 404) {
            res = await loginWithUniqueId(loginId.trim(), loginPass.trim())
          } else {
            throw err
          }
        }
        const token = res?.token || res?.accessToken
        const user = res?.admin || res?.user || res?.data
        if (!token) throw new Error(res?.message || 'Authentication failed')
        const role = user?.role || parseJwt(token)?.role
        if (role !== 'admin') throw new Error(`Not an admin account (role: ${role || 'user'}).`)
        try {
          sessionStorage.setItem(ADMIN_AUTH_KEY, JSON.stringify({ token, user }))
        } catch {}
        setAuth({ token, user })
        setLoginPass('')
        showToast('Signed in to Admin Console')
      } else if (loginMode === 'admin_signup') {
        if (!regName.trim() || !regPass.trim() || (!regEmail.trim() && !regPhone.trim())) {
          throw new Error('Name, password, and email or phone number are required')
        }
        if (regPass !== regConfirmPass) throw new Error('Passwords do not match')
        if (regPass.length < 6) throw new Error('Password must be at least 6 characters')
        const res: any = await adminTeamSignupApi({
          name: regName.trim(),
          email: regEmail.trim() || undefined,
          phone_number: regPhone.trim() || undefined,
          password: regPass,
          confirm_password: regConfirmPass,
        })
        const token = res?.token || res?.accessToken
        const user = res?.admin || res?.user || res?.data
        if (!token) throw new Error(res?.message || 'Admin registration failed')
        try {
          sessionStorage.setItem(ADMIN_AUTH_KEY, JSON.stringify({ token, user }))
        } catch {}
        setAuth({ token, user })
        setRegPass('')
        setRegConfirmPass('')
        showToast('Admin account created')
      } else if (loginMode === 'team_login') {
        if (!loginId.trim() || !loginPass.trim()) throw new Error('Enter phone number / team ID and password')
        const res: any = await teamLoginApi(loginId.trim(), loginPass.trim())
        const token = res?.token || res?.accessToken
        const user = res?.member || res?.user || res?.data
        if (!token) throw new Error(res?.message || 'Team login failed')
        try {
          sessionStorage.setItem(ADMIN_AUTH_KEY, JSON.stringify({ token, user }))
        } catch {}
        setAuth({ token, user })
        setTeamProfile(user)
        setLoginPass('')
        showToast(`Signed in as ${user?.role || 'team member'}`)
      } else {
        if (
          !regName.trim() ||
          !regPhone.trim() ||
          !regPass.trim() ||
          !teamCountry.trim() ||
          !teamHometown.trim() ||
          !teamTribe.trim()
        ) {
          throw new Error('Name, phone, password, country, hometown, and tribe are required')
        }
        if (regPass !== regConfirmPass) throw new Error('Passwords do not match')
        if (regPass.length < 6) throw new Error('Password must be at least 6 characters')
        const fd = new FormData()
        fd.append('name', regName.trim())
        fd.append('phone_number', regPhone.trim())
        fd.append('password', regPass)
        fd.append('confirm_password', regConfirmPass)
        fd.append('role', teamRole)
        fd.append('country', teamCountry.trim())
        fd.append('home_town', teamHometown.trim())
        fd.append('tribe', teamTribe.trim())
        if (teamProfileFile) fd.append('profile', teamProfileFile)
        const res: any = await teamSignupApi(fd)
        setLoginNotice(res?.message || 'Team signup submitted. Wait for admin approval before logging in.')
        setRegName('')
        setRegPhone('')
        setRegPass('')
        setRegConfirmPass('')
        setTeamCountry('')
        setTeamHometown('')
        setTeamTribe('')
        setTeamProfileFile(null)
      }
    } catch (err: any) {
      setLoginError(err?.message || 'Authentication failed')
    } finally {
      setLoginBusy(false)
    }
  }

  const handleSignOut = () => {
    try {
      sessionStorage.removeItem(ADMIN_AUTH_KEY)
    } catch { }
    setAuth(null)
    setUsers([])
    setReports([])
    setRooms([])
    setBanners([])
    setProducts([])
  }

  // Actions
  const handleChangeUserRole = async (userId: number | string, newRole: string, label?: string) => {
    if (!auth?.token) return
    try {
      await adminChangeUserRoleApi(userId, newRole, auth.token)
      setUsers((prev) =>
        prev.map((u) => (String(u.id) === String(userId) ? { ...u, role: newRole } : u))
      )
      showToast(`Updated ${label || `user #${userId}`} role to ${newRole}`)
    } catch (err: any) {
      showToast(err?.message || 'Failed to update role')
    }
  }

  const handleToggleBan = async (userId: number | string, currentlyBanned: boolean, label?: string) => {
    if (!auth?.token) return
    try {
      await adminToggleUserBanApi(userId, !currentlyBanned, auth.token)
      setUsers((prev) =>
        prev.map((u) => (String(u.id) === String(userId) ? { ...u, is_banned: !currentlyBanned } : u))
      )
      setReports((prev) =>
        prev.map((r) =>
          String(r.reported_user_id || r.reported_id) === String(userId)
            ? { ...r, is_banned: !currentlyBanned }
            : r
        )
      )
      showToast(`${!currentlyBanned ? 'Banned' : 'Unbanned'} ${label || `user #${userId}`}`)
    } catch (err: any) {
      showToast(err?.message || 'Failed to update ban status')
    }
  }

  const handleReportStatus = async (reportId: number | string, status: 'resolved' | 'dismissed' | 'pending') => {
    if (!auth?.token) return
    try {
      await adminUpdateReportStatusApi(reportId, { status }, auth.token)
      setReports((prev) =>
        prev.map((r) => (String(r.id) === String(reportId) ? { ...r, status } : r))
      )
      showToast(`Report #${reportId} marked ${status}`)
    } catch (err: any) {
      showToast(err?.message || 'Failed to update report')
    }
  }

  const handleDeleteReport = async (reportId: number | string) => {
    if (!auth?.token) return
    if (!window.confirm(`Delete report #${reportId}?`)) return
    try {
      await adminDeleteReportApi(reportId, auth.token)
      setReports((prev) => prev.filter((r) => String(r.id) !== String(reportId)))
      showToast(`Deleted report #${reportId}`)
    } catch (err: any) {
      showToast(err?.message || 'Failed to delete report')
    }
  }

  const handleToggleRoomActive = async (room: any) => {
    if (!auth?.token) return
    const nextActive = !(room.is_active !== false)
    try {
      await adminUpdateRoomApi(room.room_uid, { is_active: nextActive }, auth.token)
      setRooms((prev) =>
        prev.map((r) => (r.room_uid === room.room_uid ? { ...r, is_active: nextActive } : r))
      )
      showToast(`Room ${room.room_name} ${nextActive ? 'activated' : 'deactivated'}`)
    } catch (err: any) {
      showToast(err?.message || 'Failed to update room')
    }
  }

  const handleDeleteRoom = async (room: any) => {
    if (!auth?.token) return
    if (!window.confirm(`Permanently delete room "${room.room_name || room.room_uid}"?`)) return
    try {
      await adminDeleteRoomApi(room.room_uid, auth.token)
      setRooms((prev) => prev.filter((r) => r.room_uid !== room.room_uid))
      showToast(`Deleted room ${room.room_uid}`)
    } catch (err: any) {
      showToast(err?.message || 'Failed to delete room')
    }
  }

  const openCreateBanner = () => {
    setBannerForm(EMPTY_BANNER_FORM)
    setBannerModalOpen(true)
  }

  const openEditBanner = (b: any) => {
    setBannerForm({
      id: b.id,
      title: b.title || '',
      position: b.position || 'home_top',
      redirect_url: b.redirect_url || b.link || '',
      is_active: b.is_active !== false,
      file: null,
      preview: normalizeImageUrl(b.banner_image || b.image_url || b.image),
    })
    setBannerModalOpen(true)
  }

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!auth?.token) return
    setBannerSaving(true)
    try {
      const fd = new FormData()
      if (bannerForm.title.trim()) fd.append('title', bannerForm.title.trim())
      fd.append('position', bannerForm.position || 'home_top')
      if (bannerForm.redirect_url.trim()) fd.append('redirect_url', bannerForm.redirect_url.trim())
      fd.append('is_active', String(bannerForm.is_active))
      if (bannerForm.file) fd.append('banner_image', bannerForm.file)

      if (bannerForm.id) {
        await adminEditBannerApi(bannerForm.id, fd, auth.token)
        showToast('Banner updated')
      } else {
        if (!bannerForm.file) {
          showToast('Please select a banner image')
          setBannerSaving(false)
          return
        }
        await adminCreateBannerApi(fd, auth.token)
        showToast('Banner created')
      }
      setBannerModalOpen(false)
      setBannerForm(EMPTY_BANNER_FORM)
      loadAll()
    } catch (err: any) {
      showToast(err?.message || 'Failed to save banner')
    } finally {
      setBannerSaving(false)
    }
  }

  const handleDeleteBanner = async (bannerId: number | string) => {
    if (!auth?.token) return
    if (!window.confirm('Delete this banner?')) return
    try {
      await adminDeleteBannerApi(bannerId, auth.token)
      setBanners((prev) => prev.filter((b) => String(b.id) !== String(bannerId)))
      showToast('Banner deleted')
    } catch (err: any) {
      showToast(err?.message || 'Failed to delete banner')
    }
  }

  // Product actions
  const openCreateProduct = () => {
    setProductForm(EMPTY_PRODUCT_FORM)
    setProductModalOpen(true)
  }

  const openEditProduct = (p: any) => {
    const firstPrice = Array.isArray(p.pricing) && p.pricing.length > 0 ? p.pricing[0] : null
    const existingPreviews = Array.isArray(p.media)
      ? (p.media
          .map((m: any) => {
            const url = normalizeImageUrl(typeof m === 'string' ? m : m?.url || m?.path)
            if (!url) return null
            const isVideo =
              (typeof m === 'object' && m?.type === 'video') ||
              /\.(mp4|webm|mov|mkv|ogg|m4v)(\?.*)?$/i.test(url)
            return { url, isVideo }
          })
          .filter(Boolean) as { url: string; isVideo: boolean }[])
      : []
    setProductForm({
      product_uid: p.product_uid,
      name: p.name || '',
      category: p.category || '',
      country: p.country || 'Saudi Arabia',
      product_type: p.product_type === 'digital' ? 'digital' : 'physical',
      description: p.description || '',
      quantity: String(p.quantity ?? 0),
      currency: firstPrice?.currency || 'USD',
      price: firstPrice?.price !== undefined ? String(firstPrice.price) : '',
      discount: firstPrice?.discount !== undefined ? String(firstPrice.discount) : '0',
      discount_type: firstPrice?.discount_type === 'flat' ? 'flat' : 'percent',
      is_active: p.is_active !== false,
      replace_media: false,
      files: [],
      previews: existingPreviews,
    })
    setProductModalOpen(true)
  }

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!auth?.token) return
    if (!productForm.name.trim() || !productForm.category.trim() || !productForm.country.trim()) {
      showToast('Name, category, and country are required')
      return
    }
    const priceNum = Number(productForm.price)
    if (!productForm.price || Number.isNaN(priceNum) || priceNum < 0) {
      showToast('Please enter a valid price')
      return
    }
    setProductSaving(true)
    setProductUploadStatus(null)
    try {
      let uploadFiles = productForm.files
      if (uploadFiles.length > 0) {
        const prepared = await prepareProductMediaFiles(uploadFiles, (status) => {
          setProductUploadStatus(status)
        })
        uploadFiles = prepared.files
        if (prepared.notes.length > 0) {
          showToast(`Compressed: ${prepared.notes.join(' | ')}`)
        }
      }
      setProductUploadStatus('Uploading...')

      const fd = new FormData()
      fd.append('name', productForm.name.trim())
      fd.append('category', productForm.category.trim())
      fd.append('country', productForm.country.trim())
      fd.append('product_type', productForm.product_type)
      fd.append('description', productForm.description.trim())
      fd.append('quantity', String(Math.max(0, Math.floor(Number(productForm.quantity) || 0))))
      fd.append('is_active', String(productForm.is_active))
      fd.append(
        'pricing',
        JSON.stringify([
          {
            currency: productForm.currency.trim().toUpperCase() || 'USD',
            price: priceNum,
            discount: Math.max(0, Number(productForm.discount) || 0),
            discount_type: productForm.discount_type,
          },
        ])
      )
      if (productForm.product_uid && productForm.replace_media) {
        fd.append('replace_media', 'true')
      }
      uploadFiles.forEach((f) => fd.append('media', f))

      if (productForm.product_uid) {
        await adminUpdateProductApi(productForm.product_uid, fd, auth.token)
        showToast('Product updated')
      } else {
        await adminCreateProductApi(fd, auth.token)
        showToast('Product created')
      }
      setProductModalOpen(false)
      setProductForm(EMPTY_PRODUCT_FORM)
      loadAll()
    } catch (err: any) {
      showToast(err?.message || 'Failed to save product')
    } finally {
      setProductSaving(false)
      setProductUploadStatus(null)
    }
  }

  const handleDeleteProduct = async (productUid: string, name?: string) => {
    if (!auth?.token) return
    if (!window.confirm(`Delete product "${name || productUid}"?`)) return
    try {
      await adminDeleteProductApi(productUid, auth.token)
      setProducts((prev) => prev.filter((p) => p.product_uid !== productUid))
      showToast(`Deleted ${name || productUid}`)
    } catch (err: any) {
      showToast(err?.message || 'Failed to delete product')
    }
  }

  // Computed lists
  const pendingReportsCount = useMemo(
    () => reports.filter((r) => (r.status || 'pending').toLowerCase() === 'pending').length,
    [reports]
  )
  const activeRoomsCount = useMemo(
    () => rooms.filter((r) => r.is_active !== false).length,
    [rooms]
  )
  const activeBannersCount = useMemo(
    () => banners.filter((b) => b.is_active !== false).length,
    [banners]
  )

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase()
    return users.filter((u) => {
      if (userRoleFilter !== 'all' && String(u.role || 'user').toLowerCase() !== userRoleFilter) {
        return false
      }
      if (!q) return true
      return (
        String(u.name || '').toLowerCase().includes(q) ||
        String(u.user_uid || '').toLowerCase().includes(q) ||
        String(u.email || '').toLowerCase().includes(q) ||
        String(u.id || '').includes(q)
      )
    })
  }, [users, userSearch, userRoleFilter])

  const filteredRooms = useMemo(() => {
    const q = roomSearch.trim().toLowerCase()
    if (!q) return rooms
    return rooms.filter(
      (r) =>
        String(r.room_name || '').toLowerCase().includes(q) ||
        String(r.room_uid || '').toLowerCase().includes(q)
    )
  }, [rooms, roomSearch])

  const filteredReports = useMemo(() => {
    if (reportFilter === 'all') return reports
    return reports.filter((r) => (r.status || 'pending').toLowerCase() === reportFilter)
  }, [reports, reportFilter])

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase()
    if (!q) return products
    return products.filter(
      (p) =>
        String(p.name || '').toLowerCase().includes(q) ||
        String(p.product_uid || '').toLowerCase().includes(q) ||
        String(p.category || '').toLowerCase().includes(q) ||
        String(p.country || '').toLowerCase().includes(q)
    )
  }, [products, productSearch])

  // Theme tokens
  const surface = isDark ? 'bg-[#0b1210] text-slate-100' : 'bg-[#F4F6F9] text-slate-900'
  const card = isDark
    ? 'bg-[#121d1a] border border-white/10'
    : 'bg-white border border-slate-200/90 shadow-xs'
  const muted = isDark ? 'text-slate-400' : 'text-slate-500'
  const inputCls = isDark
    ? 'bg-[#0b1210] border border-white/15 text-white placeholder-slate-500 focus:border-[#00dfb6]'
    : 'bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 focus:border-[#007AFF]'

  // ------------------------------------------------------------------ login gate
  if (!auth?.token) {
    return (
      <div className={`min-h-screen flex items-center justify-center p-4 ${surface}`}>
        <div className={`w-full max-w-md rounded-3xl p-7 ${card}`}>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-2xl bg-[#007AFF] text-white flex items-center justify-center shadow-sm">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-black leading-tight">UADA Admin Console</h1>
              <p className={`text-xs ${muted}`}>Sign in with an administrator account</p>
            </div>
          </div>

          {/* Auth Mode Switcher */}
          <div className={`grid grid-cols-4 gap-1 p-1 rounded-xl mb-4 ${isDark ? 'bg-white/5' : 'bg-slate-100'}`}>
            {[
              { id: 'admin_login' as const, label: 'Admin In' },
              { id: 'admin_signup' as const, label: 'Admin Up' },
              { id: 'team_login' as const, label: 'Team In' },
              { id: 'team_signup' as const, label: 'Team Up' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setLoginMode(m.id)
                  setLoginError(null)
                  setLoginNotice(null)
                }}
                className={`py-1.5 rounded-lg text-[10.5px] font-bold cursor-pointer transition ${
                  loginMode === m.id
                    ? 'bg-[#007AFF] text-white shadow-xs'
                    : isDark
                    ? 'text-slate-300'
                    : 'text-slate-600'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-3">
            {(loginMode === 'admin_login' || loginMode === 'team_login') && (
              <>
                <div>
                  <label className={`block text-[11px] font-bold uppercase tracking-wider mb-1 ${muted}`}>
                    {loginMode === 'admin_login' ? 'Email / Phone / Admin UID' : 'Phone / Team UID'}
                  </label>
                  <input
                    type="text"
                    value={loginId}
                    onChange={(e) => setLoginId(e.target.value)}
                    placeholder={loginMode === 'admin_login' ? 'ADM-XXXXXX-2026 or email' : 'AGT-XXXXXX-2026 or phone'}
                    className={`w-full rounded-xl px-3.5 py-2.5 text-sm outline-none transition ${inputCls}`}
                  />
                </div>
                <div>
                  <label className={`block text-[11px] font-bold uppercase tracking-wider mb-1 ${muted}`}>
                    Password
                  </label>
                  <input
                    type="password"
                    value={loginPass}
                    onChange={(e) => setLoginPass(e.target.value)}
                    placeholder="••••••••"
                    className={`w-full rounded-xl px-3.5 py-2.5 text-sm outline-none transition ${inputCls}`}
                  />
                </div>
              </>
            )}

            {loginMode === 'admin_signup' && (
              <>
                <input
                  type="text"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Full name *"
                  className={`w-full rounded-xl px-3.5 py-2.5 text-sm outline-none transition ${inputCls}`}
                />
                <input
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="Email (or enter phone below)"
                  className={`w-full rounded-xl px-3.5 py-2.5 text-sm outline-none transition ${inputCls}`}
                />
                <input
                  type="tel"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  placeholder="Phone number (optional if email given)"
                  className={`w-full rounded-xl px-3.5 py-2.5 text-sm outline-none transition ${inputCls}`}
                />
                <input
                  type="password"
                  value={regPass}
                  onChange={(e) => setRegPass(e.target.value)}
                  placeholder="Password (min 6 chars) *"
                  className={`w-full rounded-xl px-3.5 py-2.5 text-sm outline-none transition ${inputCls}`}
                />
                <input
                  type="password"
                  value={regConfirmPass}
                  onChange={(e) => setRegConfirmPass(e.target.value)}
                  placeholder="Confirm password *"
                  className={`w-full rounded-xl px-3.5 py-2.5 text-sm outline-none transition ${inputCls}`}
                />
              </>
            )}

            {loginMode === 'team_signup' && (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Full name *"
                    className={`w-full rounded-xl px-3 py-2 text-xs outline-none transition ${inputCls}`}
                  />
                  <input
                    type="tel"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="Phone *"
                    className={`w-full rounded-xl px-3 py-2 text-xs outline-none transition ${inputCls}`}
                  />
                </div>
                <select
                  value={teamRole}
                  onChange={(e) => setTeamRole(e.target.value as 'agent' | 'support' | 'management')}
                  className={`w-full rounded-xl px-3 py-2 text-xs outline-none transition ${inputCls}`}
                >
                  <option value="agent">Agent</option>
                  <option value="support">Support</option>
                  <option value="management">Management</option>
                </select>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={teamCountry}
                    onChange={(e) => setTeamCountry(e.target.value)}
                    placeholder="Country *"
                    className={`w-full rounded-xl px-3 py-2 text-xs outline-none transition ${inputCls}`}
                  />
                  <input
                    type="text"
                    value={teamHometown}
                    onChange={(e) => setTeamHometown(e.target.value)}
                    placeholder="Hometown *"
                    className={`w-full rounded-xl px-3 py-2 text-xs outline-none transition ${inputCls}`}
                  />
                  <input
                    type="text"
                    value={teamTribe}
                    onChange={(e) => setTeamTribe(e.target.value)}
                    placeholder="Tribe *"
                    className={`w-full rounded-xl px-3 py-2 text-xs outline-none transition ${inputCls}`}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="password"
                    value={regPass}
                    onChange={(e) => setRegPass(e.target.value)}
                    placeholder="Password *"
                    className={`w-full rounded-xl px-3 py-2 text-xs outline-none transition ${inputCls}`}
                  />
                  <input
                    type="password"
                    value={regConfirmPass}
                    onChange={(e) => setRegConfirmPass(e.target.value)}
                    placeholder="Confirm *"
                    className={`w-full rounded-xl px-3 py-2 text-xs outline-none transition ${inputCls}`}
                  />
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setTeamProfileFile(e.target.files?.[0] || null)}
                  className={`w-full text-[11px] ${muted}`}
                />
              </>
            )}

            {loginNotice && (
              <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 rounded-xl px-3 py-2">
                {loginNotice}
              </p>
            )}
            {loginError && (
              <p className="text-xs font-medium text-rose-500 bg-rose-500/10 rounded-xl px-3 py-2">
                {loginError}
              </p>
            )}
            <button
              type="submit"
              disabled={loginBusy}
              className="w-full py-2.5 rounded-xl bg-[#007AFF] hover:bg-[#0066D6] text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loginBusy && <Loader2 className="w-4 h-4 animate-spin" />}
              {loginMode === 'admin_signup'
                ? 'Create Admin Account'
                : loginMode === 'team_signup'
                  ? 'Submit Team Application'
                  : 'Sign In'}
            </button>
          </form>

          <a
            href="/"
            className={`mt-5 flex items-center justify-center gap-1.5 text-xs font-semibold hover:underline ${muted}`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to App
          </a>
        </div>
      </div>
    )
  }

  // Team Member Portal (agent / support / management)
  if (jwtRole && ['agent', 'support', 'management'].includes(String(jwtRole).toLowerCase())) {
    const member = teamProfile || auth.user
    const avatar = normalizeImageUrl(member?.profile_image)
    return (
      <div className={`min-h-screen flex items-center justify-center p-4 ${surface}`}>
        <div className={`w-full max-w-md rounded-3xl p-6 space-y-4 ${card}`}>
          <div className="flex items-center gap-3">
            {avatar ? (
              <img src={avatar} alt={member?.name} className="w-14 h-14 rounded-2xl object-cover" />
            ) : (
              <div className="w-14 h-14 rounded-2xl bg-[#007AFF] text-white flex items-center justify-center text-xl font-black">
                {String(member?.name || 'T').charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <div className="text-base font-black truncate">{member?.name || 'Team Member'}</div>
              <div className={`text-xs font-mono ${muted}`}>{member?.team_uid || '—'}</div>
              <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/15 text-emerald-500">
                {member?.role || jwtRole} · {member?.approval_status || 'approved'}
              </span>
            </div>
          </div>

          <div className={`rounded-2xl p-3.5 space-y-1.5 text-xs ${isDark ? 'bg-white/5' : 'bg-slate-50'}`}>
            <div className="flex justify-between"><span className={muted}>Phone</span><span className="font-bold">{member?.phone_number || '—'}</span></div>
            <div className="flex justify-between"><span className={muted}>Country</span><span className="font-bold">{member?.country || '—'}</span></div>
            <div className="flex justify-between"><span className={muted}>Hometown</span><span className="font-bold">{member?.home_town || '—'}</span></div>
            <div className="flex justify-between"><span className={muted}>Tribe</span><span className="font-bold">{member?.tribe || '—'}</span></div>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="w-full py-2.5 rounded-xl bg-rose-500/15 text-rose-500 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </div>
    )
  }

  const pendingTeamCount = teamMembers.filter((m) => String(m.approval_status || '').toLowerCase() === 'pending').length

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'users', label: 'Users', icon: <Users className="w-4 h-4" />, badge: users.length || undefined },
    { id: 'team', label: 'Team', icon: <Shield className="w-4 h-4" />, badge: pendingTeamCount || undefined },
    {
      id: 'reports',
      label: 'Reports',
      icon: <Flag className="w-4 h-4" />,
      badge: pendingReportsCount || undefined,
    },
    { id: 'rooms', label: 'Rooms', icon: <Radio className="w-4 h-4" />, badge: rooms.length || undefined },
    { id: 'banners', label: 'Banners', icon: <ImageIcon className="w-4 h-4" />, badge: banners.length || undefined },
    { id: 'products', label: 'Products', icon: <ShoppingBag className="w-4 h-4" />, badge: products.length || undefined },
    { id: 'bank', label: 'Bank', icon: <Coins className="w-4 h-4" />, badge: bankEntries.length || undefined },
  ]

  return (
    <div className={`min-h-screen flex flex-col lg:flex-row ${surface}`}>
      {/* Toast */}
      {toast && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[120] bg-[#1D1D1F]/90 text-white backdrop-blur-md px-4 py-2 rounded-full text-xs font-medium shadow-lg">
          {toast}
        </div>
      )}

      {/* Sidebar (desktop) / Top bar (mobile) */}
      <aside
        className={`w-full lg:w-64 lg:min-h-screen shrink-0 border-b lg:border-b-0 lg:border-r ${
          isDark ? 'bg-[#0e1714] border-white/10' : 'bg-white border-slate-200'
        } flex flex-col`}
      >
        <div className="px-5 py-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#007AFF] text-white flex items-center justify-center shrink-0">
              <Shield className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-black truncate">UADA Admin</div>
              <div className={`text-[10px] font-semibold uppercase tracking-wide ${muted}`}>
                {jwtRole || 'session'}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1 lg:hidden">
            <button
              type="button"
              onClick={toggleTheme}
              className={`p-2 rounded-lg cursor-pointer ${isDark ? 'hover:bg-white/10' : 'hover:bg-slate-100'}`}
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <nav className="px-3 pb-3 lg:pb-0 flex lg:flex-col gap-1 overflow-x-auto no-scrollbar">
          {navItems.map((item) => {
            const active = tab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#007AFF] text-white shadow-xs'
                    : isDark
                    ? 'text-slate-300 hover:bg-white/5'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {item.icon}
                <span className="flex-1 text-left">{item.label}</span>
                {item.badge !== undefined && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                      active
                        ? 'bg-white/25 text-white'
                        : item.id === 'reports' && pendingReportsCount > 0
                        ? 'bg-rose-500/15 text-rose-500'
                        : isDark
                        ? 'bg-white/10 text-slate-300'
                        : 'bg-slate-200/80 text-slate-600'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="hidden lg:flex mt-auto p-3 flex-col gap-1.5 border-t border-black/5 dark:border-white/10">
          <button
            type="button"
            onClick={toggleTheme}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              isDark ? 'text-slate-300 hover:bg-white/5' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
          <a
            href="/"
            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold ${
              isDark ? 'text-slate-300 hover:bg-white/5' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to App</span>
          </a>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-500 hover:bg-rose-500/10 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-black capitalize tracking-tight">{tab}</h1>
            <p className={`text-xs ${muted}`}>
              Signed in as {auth.user?.name || 'User'} {auth.user?.user_uid ? `(${auth.user.user_uid})` : ''}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadAll}
              disabled={loading}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer ${card} hover:opacity-90 disabled:opacity-50`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            {tab === 'banners' && (
              <button
                type="button"
                onClick={openCreateBanner}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#007AFF] hover:bg-[#0066D6] text-white text-xs font-bold cursor-pointer shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                New Banner
              </button>
            )}
            {tab === 'products' && (
              <button
                type="button"
                onClick={openCreateProduct}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#007AFF] hover:bg-[#0066D6] text-white text-xs font-bold cursor-pointer shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                New Product
              </button>
            )}
          </div>
        </div>

        {/* Non-admin warning */}
        {jwtRole && jwtRole !== 'admin' && (
          <div className="flex items-center gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs font-medium text-amber-700 dark:text-amber-300">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              Your account role is <strong>{jwtRole}</strong>. Admin-only endpoints require <code>role: &quot;admin&quot;</code> on the backend.
            </span>
          </div>
        )}

        {errorMsg && (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-600 dark:text-rose-400">
            {errorMsg}
          </div>
        )}

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
              {[
                { label: 'Total Users', value: users.length, icon: <Users className="w-5 h-5 text-[#007AFF]" />, tint: 'bg-[#007AFF]/10', go: 'users' as AdminTab },
                { label: 'Active Rooms', value: activeRoomsCount, icon: <Radio className="w-5 h-5 text-emerald-500" />, tint: 'bg-emerald-500/10', go: 'rooms' as AdminTab },
                { label: 'Pending Reports', value: pendingReportsCount, icon: <Flag className="w-5 h-5 text-rose-500" />, tint: 'bg-rose-500/10', go: 'reports' as AdminTab },
                { label: 'Active Banners', value: activeBannersCount, icon: <ImageIcon className="w-5 h-5 text-amber-500" />, tint: 'bg-amber-500/10', go: 'banners' as AdminTab },
              ].map((stat) => (
                <button
                  key={stat.label}
                  type="button"
                  onClick={() => setTab(stat.go)}
                  className={`rounded-2xl p-4 sm:p-5 text-left transition hover:scale-[1.01] cursor-pointer ${card}`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${stat.tint}`}>
                    {stat.icon}
                  </div>
                  <div className="text-2xl font-black tracking-tight">{stat.value}</div>
                  <div className={`text-xs font-semibold mt-0.5 ${muted}`}>{stat.label}</div>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              <div className={`rounded-2xl p-5 ${card}`}>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-black">Recent Reports</h2>
                  <button
                    type="button"
                    onClick={() => setTab('reports')}
                    className="text-xs font-bold text-[#007AFF] cursor-pointer"
                  >
                    View all
                  </button>
                </div>
                {reports.length === 0 ? (
                  <p className={`text-xs py-6 text-center ${muted}`}>No reports found.</p>
                ) : (
                  <div className="space-y-2.5">
                    {reports.slice(0, 5).map((r) => (
                      <div
                        key={r.id}
                        className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 ${
                          isDark ? 'bg-white/[0.04]' : 'bg-slate-50'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold truncate">
                            {r.reported_name || r.reported_user_name || `User #${r.reported_user_id || r.reported_id}`}
                          </div>
                          <div className={`text-[11px] truncate ${muted}`}>{r.reason || 'No reason provided'}</div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase shrink-0 ${
                            (r.status || 'pending') === 'pending'
                              ? 'bg-rose-500/15 text-rose-500'
                              : 'bg-emerald-500/15 text-emerald-600'
                          }`}
                        >
                          {r.status || 'pending'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className={`rounded-2xl p-5 ${card}`}>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-black">Recent Rooms</h2>
                  <button
                    type="button"
                    onClick={() => setTab('rooms')}
                    className="text-xs font-bold text-[#007AFF] cursor-pointer"
                  >
                    View all
                  </button>
                </div>
                {rooms.length === 0 ? (
                  <p className={`text-xs py-6 text-center ${muted}`}>No rooms found.</p>
                ) : (
                  <div className="space-y-2.5">
                    {rooms.slice(0, 5).map((rm) => (
                      <div
                        key={rm.room_uid}
                        className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 ${
                          isDark ? 'bg-white/[0.04]' : 'bg-slate-50'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold truncate">{rm.room_name || rm.room_uid}</div>
                          <div className={`text-[11px] font-mono ${muted}`}>{rm.room_uid}</div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                            rm.is_active !== false
                              ? 'bg-emerald-500/15 text-emerald-600'
                              : 'bg-slate-500/15 text-slate-500'
                          }`}
                        >
                          {rm.is_active !== false ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* USERS */}
        {tab === 'users' && (
          <div className={`rounded-2xl overflow-hidden ${card}`}>
            <div className="p-4 border-b border-black/5 dark:border-white/10 space-y-3">
              <div className="flex items-center gap-2">
                <div className="relative flex-1 max-w-sm">
                  <Search className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 ${muted}`} />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search name, UID, or email..."
                    className={`w-full rounded-xl pl-9 pr-3 py-2 text-xs outline-none ${inputCls}`}
                  />
                </div>
                <span className={`text-xs font-semibold ${muted}`}>{filteredUsers.length} users</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(['all', 'user', 'agent', 'support', 'admin'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setUserRoleFilter(r)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold capitalize cursor-pointer transition ${
                      userRoleFilter === r
                        ? 'bg-[#007AFF] text-white'
                        : isDark
                        ? 'bg-white/10 text-slate-300'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className={isDark ? 'bg-white/[0.03] text-slate-400' : 'bg-slate-50 text-slate-500'}>
                  <tr>
                    <th className="px-4 py-3 font-bold">User</th>
                    <th className="px-4 py-3 font-bold">UID</th>
                    <th className="px-4 py-3 font-bold">Role</th>
                    <th className="px-4 py-3 font-bold">Status</th>
                    <th className="px-4 py-3 font-bold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5 dark:divide-white/10">
                  {filteredUsers.map((u) => {
                    const av = normalizeImageUrl(u.profile_image)
                    const banned = Boolean(u.is_banned)
                    return (
                      <tr key={u.id} className={isDark ? 'hover:bg-white/[0.02]' : 'hover:bg-slate-50/70'}>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            {av ? (
                              <img src={av} alt="" className="w-8 h-8 rounded-full object-cover shrink-0" />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-[#007AFF]/15 text-[#007AFF] font-black flex items-center justify-center shrink-0">
                                {(u.name || 'U').charAt(0).toUpperCase()}
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="font-bold truncate">{u.name || `User #${u.id}`}</div>
                              {u.email && <div className={`text-[10px] truncate ${muted}`}>{u.email}</div>}
                            </div>
                          </div>
                        </td>
                        <td className={`px-4 py-3 font-mono text-[11px] ${muted}`}>{u.user_uid || u.id}</td>
                        <td className="px-4 py-3">
                          {u.role === 'admin' ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-purple-500/15 text-purple-500">
                              admin
                            </span>
                          ) : (
                            <select
                              value={(u.role || 'user').toLowerCase()}
                              onChange={(e) => handleChangeUserRole(u.id, e.target.value, u.name)}
                              className={`rounded-lg px-2 py-1 text-[11px] font-bold outline-none cursor-pointer ${inputCls}`}
                            >
                              <option value="user">user</option>
                              <option value="agent">agent</option>
                              <option value="support">support</option>
                            </select>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              banned ? 'bg-rose-500/15 text-rose-500' : 'bg-emerald-500/15 text-emerald-600'
                            }`}
                          >
                            {banned ? 'Banned' : 'Active'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleToggleBan(u.id, banned, u.name)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                              banned
                                ? 'bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/25'
                                : 'bg-rose-500/15 text-rose-500 hover:bg-rose-500/25'
                            }`}
                          >
                            {banned ? <CheckCircle2 className="w-3 h-3" /> : <Ban className="w-3 h-3" />}
                            {banned ? 'Unban' : 'Ban'}
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                  {filteredUsers.length === 0 && (
                    <tr>
                      <td colSpan={5} className={`px-4 py-10 text-center ${muted}`}>
                        No users found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* REPORTS */}
        {tab === 'reports' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {(['all', 'pending', 'resolved', 'dismissed'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setReportFilter(status)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold capitalize cursor-pointer transition ${
                    reportFilter === status
                      ? 'bg-[#007AFF] text-white'
                      : isDark
                      ? 'bg-white/10 text-slate-300 hover:bg-white/15'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredReports.map((r) => {
                const reportedId = r.reported_user_id || r.reported_id
                const banned = Boolean(r.is_banned)
                return (
                  <div key={r.id} className={`rounded-2xl p-4 space-y-3 ${card}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-black truncate">
                          Report #{r.id} · {r.reported_name || r.reported_user_name || `User #${reportedId}`}
                        </div>
                        <div className={`text-[11px] ${muted}`}>
                          By {r.reporter_name || r.reporter_user_name || `User #${r.reporter_id}`}
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase shrink-0 ${
                          (r.status || 'pending') === 'pending'
                            ? 'bg-rose-500/15 text-rose-500'
                            : (r.status || '') === 'resolved'
                            ? 'bg-emerald-500/15 text-emerald-600'
                            : 'bg-slate-500/15 text-slate-500'
                        }`}
                      >
                        {r.status || 'pending'}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed break-words">{r.reason || r.description || 'No details'}</p>
                    <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-black/5 dark:border-white/10">
                      <button
                        type="button"
                        onClick={() => handleReportStatus(r.id, 'resolved')}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-600 text-[11px] font-bold cursor-pointer"
                      >
                        Resolve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReportStatus(r.id, 'dismissed')}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                          isDark ? 'bg-white/10 text-slate-300' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        Dismiss
                      </button>
                      {reportedId && (
                        <button
                          type="button"
                          onClick={() => handleToggleBan(reportedId, banned, r.reported_name)}
                          className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 text-[11px] font-bold cursor-pointer"
                        >
                          {banned ? 'Unban' : 'Ban User'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteReport(r.id)}
                        className="ml-auto p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                        title="Delete report"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )
              })}
              {filteredReports.length === 0 && (
                <div className={`col-span-full rounded-2xl p-10 text-center text-xs ${card} ${muted}`}>
                  No reports match this filter.
                </div>
              )}
            </div>
          </div>
        )}

        {/* ROOMS */}
        {tab === 'rooms' && (
          <div className={`rounded-2xl overflow-hidden ${card}`}>
            <div className="p-4 border-b border-black/5 dark:border-white/10 flex items-center gap-2">
              <div className="relative flex-1 max-w-sm">
                <Search className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 ${muted}`} />
                <input
                  type="text"
                  value={roomSearch}
                  onChange={(e) => setRoomSearch(e.target.value)}
                  placeholder="Search room name or UID..."
                  className={`w-full rounded-xl pl-9 pr-3 py-2 text-xs outline-none ${inputCls}`}
                />
              </div>
              <span className={`text-xs font-semibold ${muted}`}>{filteredRooms.length} rooms</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className={isDark ? 'bg-white/[0.03] text-slate-400' : 'bg-slate-50 text-slate-500'}>
                  <tr>
                    <th className="px-4 py-3 font-bold">Room</th>
                    <th className="px-4 py-3 font-bold">UID</th>
                    <th className="px-4 py-3 font-bold">Level</th>
                    <th className="px-4 py-3 font-bold">Status</th>
                    <th className="px-4 py-3 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5 dark:divide-white/10">
                  {filteredRooms.map((rm) => {
                    const active = rm.is_active !== false
                    return (
                      <tr key={rm.room_uid} className={isDark ? 'hover:bg-white/[0.02]' : 'hover:bg-slate-50/70'}>
                        <td className="px-4 py-3 font-bold">{rm.room_name || 'Untitled Room'}</td>
                        <td className={`px-4 py-3 font-mono text-[11px] ${muted}`}>{rm.room_uid}</td>
                        <td className="px-4 py-3">Lv.{rm.room_level ?? 1}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              active ? 'bg-emerald-500/15 text-emerald-600' : 'bg-slate-500/15 text-slate-500'
                            }`}
                          >
                            {active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                          <button
                            type="button"
                            onClick={() => handleToggleRoomActive(rm)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                              active
                                ? 'bg-amber-500/15 text-amber-600'
                                : 'bg-emerald-500/15 text-emerald-600'
                            }`}
                          >
                            <Power className="w-3 h-3" />
                            {active ? 'Disable' : 'Enable'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteRoom(rm)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/15 text-rose-500 text-[11px] font-bold cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            Delete
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                  {filteredRooms.length === 0 && (
                    <tr>
                      <td colSpan={5} className={`px-4 py-10 text-center ${muted}`}>
                        No rooms found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* BANNERS */}
        {tab === 'banners' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {banners.map((b) => {
              const img = normalizeImageUrl(b.banner_image || b.image_url || b.image)
              return (
                <div key={b.id} className={`rounded-2xl overflow-hidden flex flex-col ${card}`}>
                  <div className="aspect-[16/8] bg-black/10 overflow-hidden">
                    {img ? (
                      <img src={img} alt={b.title || 'Banner'} className="w-full h-full object-cover" />
                    ) : (
                      <div className={`w-full h-full flex items-center justify-center text-xs ${muted}`}>
                        No image
                      </div>
                    )}
                  </div>
                  <div className="p-4 flex-1 flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-sm font-black truncate">{b.title || `Banner #${b.id}`}</div>
                        <div className={`text-[11px] font-mono ${muted}`}>{b.position || 'home_top'}</div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                          b.is_active !== false
                            ? 'bg-emerald-500/15 text-emerald-600'
                            : 'bg-slate-500/15 text-slate-500'
                        }`}
                      >
                        {b.is_active !== false ? 'Active' : 'Hidden'}
                      </span>
                    </div>
                    <div className="mt-auto pt-2 flex items-center gap-2 border-t border-black/5 dark:border-white/10">
                      <button
                        type="button"
                        onClick={() => openEditBanner(b)}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                          isDark ? 'bg-white/10 text-white' : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteBanner(b.id)}
                        className="p-1.5 rounded-lg bg-rose-500/15 text-rose-500 cursor-pointer"
                        title="Delete banner"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
            {banners.length === 0 && (
              <div className={`col-span-full rounded-2xl p-10 text-center text-xs ${card} ${muted}`}>
                No banners yet. Click <strong>New Banner</strong> to create one.
              </div>
            )}
          </div>
        )}
        {/* PRODUCTS */}
        {tab === 'products' && (
          <div className="space-y-4">
            <div className={`rounded-2xl p-3.5 flex items-center gap-2 ${card}`}>
              <div className="relative flex-1 max-w-sm">
                <Search className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 ${muted}`} />
                <input
                  type="text"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Search name, UID, category, or country..."
                  className={`w-full rounded-xl pl-9 pr-3 py-2 text-xs outline-none ${inputCls}`}
                />
              </div>
              <span className={`text-xs font-semibold ${muted}`}>{filteredProducts.length} products</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredProducts.map((p) => {
                const firstMedia = Array.isArray(p.media) && p.media.length > 0 ? p.media[0] : null
                const mediaUrl = normalizeImageUrl(
                  typeof firstMedia === 'string' ? firstMedia : firstMedia?.url || firstMedia?.path
                )
                const isFirstVideo =
                  Boolean(mediaUrl) &&
                  ((typeof firstMedia === 'object' && firstMedia?.type === 'video') ||
                    /\.(mp4|webm|mov|mkv|ogg|m4v)(\?.*)?$/i.test(mediaUrl || ''))
                const priceObj = Array.isArray(p.pricing) && p.pricing.length > 0 ? p.pricing[0] : null
                return (
                  <div key={p.product_uid} className={`rounded-2xl overflow-hidden flex flex-col ${card}`}>
                    <div className="aspect-[16/10] bg-black/5 dark:bg-black/30 overflow-hidden relative">
                      {mediaUrl ? (
                        isFirstVideo ? (
                          <video
                            src={mediaUrl}
                            autoPlay
                            loop
                            muted
                            playsInline
                            preload="metadata"
                            className="w-full h-full object-cover bg-black"
                          />
                        ) : (
                          <img src={mediaUrl} alt={p.name} className="w-full h-full object-cover" />
                        )
                      ) : (
                        <div className={`w-full h-full flex items-center justify-center text-xs ${muted}`}>
                          No media
                        </div>
                      )}
                      <span
                        className={`absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          p.is_active !== false
                            ? 'bg-emerald-500/90 text-white'
                            : 'bg-slate-600/90 text-white'
                        }`}
                      >
                        {p.is_active !== false ? 'Active' : 'Hidden'}
                      </span>
                    </div>
                    <div className="p-4 flex-1 flex flex-col gap-2">
                      <div>
                        <div className="text-sm font-black truncate">{p.name}</div>
                        <div className={`text-[11px] font-mono ${muted}`}>
                          {p.product_uid} · {p.category} · {p.country}
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-xs pt-1">
                        <span className="font-black text-[#007AFF]">
                          {priceObj
                            ? `${priceObj.currency} ${priceObj.final_price ?? priceObj.price}`
                            : 'No price'}
                          {priceObj && Number(priceObj.discount) > 0 && (
                            <span className={`ml-1.5 text-[10px] line-through font-normal ${muted}`}>
                              {priceObj.price}
                            </span>
                          )}
                        </span>
                        <span className={`text-[11px] font-semibold ${muted}`}>
                          Qty: {p.quantity ?? 0} · {p.product_type || 'physical'}
                        </span>
                      </div>
                      <div className="mt-auto pt-2 flex items-center gap-2 border-t border-black/5 dark:border-white/10">
                        <button
                          type="button"
                          onClick={() => openEditProduct(p)}
                          className={`flex-1 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                            isDark ? 'bg-white/10 text-white' : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(p.product_uid, p.name)}
                          className="p-1.5 rounded-lg bg-rose-500/15 text-rose-500 cursor-pointer"
                          title="Delete product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
              {filteredProducts.length === 0 && (
                <div className={`col-span-full rounded-2xl p-10 text-center text-xs ${card} ${muted}`}>
                  No products yet. Click <strong>New Product</strong> to add one.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Bank / Coins (2-Stage: Central Deposit + Separate Rates) */}
        {tab === 'bank' && (() => {
          const filteredBank = bankEntries.filter(
            (it) => String(it.coin_type || '').toLowerCase() === bankFilterCoinType
          )
          const totalCoins =
            bankBalance?.total_coins ??
            bankBalance?.central_total_coins ??
            bankEntries.reduce((s, x) => s + Number(x.coin || 0), 0)
          const totalGold =
            bankBalance?.gold_coins ??
            bankBalance?.total_gold_coins ??
            bankEntries.filter((x) => x.coin_type === 'gold').reduce((s, x) => s + Number(x.coin || 0), 0)
          const totalSilver =
            bankBalance?.silver_coins ??
            bankBalance?.total_silver_coins ??
            bankEntries.filter((x) => x.coin_type === 'silver').reduce((s, x) => s + Number(x.coin || 0), 0)
          const valObj = bankValuation?.valuation || bankValuation || null

          return (
            <div className="space-y-5">
              {bankLedgerMissing && (
                <div className="flex items-start gap-2.5 px-4 py-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-amber-600 dark:text-amber-300 text-xs">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    New bank routes (<code>GET /api/admin/coins/all</code>, <code>GET /api/admin/coin/deposit</code>) returned 404.
                    Deploy the latest <code>adminRoutes.js</code> &amp; <code>createcoin*</code> files to the VPS.
                  </span>
                </div>
              )}

              {/* Summary Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div className={`rounded-2xl p-4 ${card}`}>
                  <div className={`text-[11px] font-bold uppercase tracking-wider ${muted}`}>Central Deposit</div>
                  <div className="text-2xl font-black mt-1 text-[#007AFF]">{Number(totalCoins || 0).toLocaleString()}</div>
                  <div className={`text-[10px] mt-1 ${muted}`}>
                    {valObj?.total_value !== undefined
                      ? `Live value: ${Number(valObj.total_value || 0).toLocaleString()} ${valObj.currency || rateCurrency}`
                      : 'Stage 1 total minted coins'}
                  </div>
                </div>
                <div className={`rounded-2xl p-4 ${card}`}>
                  <div className={`text-[11px] font-bold uppercase tracking-wider ${muted}`}>Gold Coins</div>
                  <div className="text-2xl font-black mt-1 text-amber-500">{Number(totalGold || 0).toLocaleString()}</div>
                  <div className={`text-[10px] mt-1 ${muted}`}>
                    {(() => {
                      const r = bankRates.find((x) => x.coin_type === 'gold')
                      return r ? `Active rate: ${r.rate_per_coin} ${r.currency}` : 'No rate set yet'
                    })()}
                  </div>
                </div>
                <div className={`rounded-2xl p-4 ${card}`}>
                  <div className={`text-[11px] font-bold uppercase tracking-wider ${muted}`}>Silver Coins</div>
                  <div className="text-2xl font-black mt-1 text-slate-400">{Number(totalSilver || 0).toLocaleString()}</div>
                  <div className={`text-[10px] mt-1 ${muted}`}>
                    {(() => {
                      const r = bankRates.find((x) => x.coin_type === 'silver')
                      return r ? `Active rate: ${r.rate_per_coin} ${r.currency}` : 'No rate set yet'
                    })()}
                  </div>
                </div>
                <div className={`rounded-2xl p-4 ${card}`}>
                  <div className={`text-[11px] font-bold uppercase tracking-wider ${muted}`}>Mint Entries</div>
                  <div className="text-2xl font-black mt-1">{bankEntries.length}</div>
                  <button
                    type="button"
                    onClick={loadBank}
                    disabled={bankLoading}
                    className={`text-[10px] mt-1 font-bold text-[#007AFF] cursor-pointer flex items-center gap-1 disabled:opacity-50`}
                  >
                    <RefreshCw className={`w-3 h-3 ${bankLoading ? 'animate-spin' : ''}`} />
                    Refresh Bank
                  </button>
                </div>
              </div>

              {/* Stage 1: Generate Coins (No Pricing) */}
              <form onSubmit={handleCreateBankCoin} className={`rounded-2xl p-5 space-y-4 ${card}`}>
                <div>
                  <h3 className="text-sm font-black flex items-center gap-2">
                    <Coins className="w-4 h-4 text-amber-500" />
                    Stage 1 · Generate Coins into Central Deposit
                  </h3>
                  <p className={`text-[11px] ${muted}`}>POST /api/admin/coin/create (pricing is managed separately below)</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                  <div>
                    <label className={`block text-[11px] font-bold mb-1 ${muted}`}>Coin Type</label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(['gold', 'silver'] as const).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setBankCoinType(t)}
                          className={`py-2 rounded-xl text-xs font-bold capitalize cursor-pointer border ${
                            bankCoinType === t
                              ? t === 'gold'
                                ? 'bg-amber-500 text-white border-amber-500'
                                : 'bg-slate-500 text-white border-slate-500'
                              : isDark
                                ? 'bg-white/5 border-white/10 text-slate-300'
                                : 'bg-slate-50 border-slate-200 text-slate-600'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className={`block text-[11px] font-bold mb-1 ${muted}`}>Coins (Integer) *</label>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={bankCoinQty}
                      onChange={(e) => setBankCoinQty(e.target.value)}
                      placeholder="5000"
                      className={`w-full rounded-xl px-3 py-2 text-xs outline-none ${inputCls}`}
                    />
                  </div>

                  <div>
                    <label className={`block text-[11px] font-bold mb-1 ${muted}`}>Note (optional)</label>
                    <input
                      type="text"
                      value={bankNote}
                      onChange={(e) => setBankNote(e.target.value)}
                      placeholder="Initial mint"
                      className={`w-full rounded-xl px-3 py-2 text-xs outline-none ${inputCls}`}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={bankCreating}
                    className="py-2 px-4 rounded-xl bg-[#007AFF] hover:bg-[#0066D6] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {bankCreating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                    Generate Coins
                  </button>
                </div>
              </form>

              {/* Stage 2: Separate Coin Rates */}
              <form onSubmit={handleSaveCoinRate} className={`rounded-2xl p-5 space-y-4 ${card}`}>
                <div>
                  <h3 className="text-sm font-black">Stage 2 · Set Active Coin Rate</h3>
                  <p className={`text-[11px] ${muted}`}>POST /api/admin/coin/rates (updates live deposit valuation)</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
                  <div>
                    <label className={`block text-[11px] font-bold mb-1 ${muted}`}>Coin Type</label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(['gold', 'silver'] as const).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setRateCoinType(t)}
                          className={`py-2 rounded-xl text-xs font-bold capitalize cursor-pointer border ${
                            rateCoinType === t
                              ? t === 'gold'
                                ? 'bg-amber-500 text-white border-amber-500'
                                : 'bg-slate-500 text-white border-slate-500'
                              : isDark
                                ? 'bg-white/5 border-white/10 text-slate-300'
                                : 'bg-slate-50 border-slate-200 text-slate-600'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className={`block text-[11px] font-bold mb-1 ${muted}`}>Currency</label>
                    <input
                      type="text"
                      value={rateCurrency}
                      onChange={(e) => setRateCurrency(e.target.value.toUpperCase())}
                      placeholder="SAR"
                      className={`w-full rounded-xl px-3 py-2 text-xs outline-none uppercase ${inputCls}`}
                    />
                  </div>

                  <div>
                    <label className={`block text-[11px] font-bold mb-1 ${muted}`}>Rate / Coin *</label>
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={rateValue}
                      onChange={(e) => setRateValue(e.target.value)}
                      placeholder="15"
                      className={`w-full rounded-xl px-3 py-2 text-xs outline-none ${inputCls}`}
                    />
                  </div>

                  <div>
                    <label className={`block text-[11px] font-bold mb-1 ${muted}`}>Note (optional)</label>
                    <input
                      type="text"
                      value={rateNote}
                      onChange={(e) => setRateNote(e.target.value)}
                      placeholder="Q1 pricing"
                      className={`w-full rounded-xl px-3 py-2 text-xs outline-none ${inputCls}`}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={rateSaving}
                    className="py-2 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {rateSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    Save Rate
                  </button>
                </div>

                {bankRateHistory.length > 0 && (
                  <div className="pt-2 border-t border-black/5 dark:border-white/10">
                    <div className={`text-[11px] font-bold mb-2 ${muted}`}>Recent Rate History</div>
                    <div className="flex flex-wrap gap-2">
                      {bankRateHistory.slice(0, 6).map((h: any, idx: number) => (
                        <span
                          key={h.rate_uid || h.id || idx}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            isDark ? 'bg-white/5 text-slate-300' : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {h.coin_type}: {h.rate_per_coin} {h.currency}
                          {h.is_active ? ' · active' : ''}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </form>

              {/* Gold | Silver Filter + Ledger Table */}
              <div className="flex flex-wrap items-center gap-2">
                {(['gold', 'silver'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setBankFilterCoinType(t)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-bold capitalize cursor-pointer ${
                      bankFilterCoinType === t
                        ? t === 'gold'
                          ? 'bg-amber-500 text-white'
                          : 'bg-slate-500 text-white'
                        : isDark
                          ? 'bg-white/10 text-slate-300'
                          : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <div className={`rounded-2xl overflow-hidden ${card}`}>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className={isDark ? 'bg-white/5 text-slate-400' : 'bg-slate-50 text-slate-500'}>
                      <tr>
                        <th className="px-4 py-3 font-bold">Bank UID</th>
                        <th className="px-4 py-3 font-bold">Type</th>
                        <th className="px-4 py-3 font-bold">Created By</th>
                        <th className="px-4 py-3 font-bold">Coins</th>
                        <th className="px-4 py-3 font-bold">Note</th>
                        <th className="px-4 py-3 font-bold">Created</th>
                        <th className="px-4 py-3 font-bold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/5 dark:divide-white/10">
                      {filteredBank.map((entry) => (
                        <tr key={entry.bank_uid} className={isDark ? 'hover:bg-white/5' : 'hover:bg-slate-50'}>
                          <td className="px-4 py-3 font-mono font-bold">{entry.bank_uid}</td>
                          <td className="px-4 py-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                                entry.coin_type === 'gold'
                                  ? 'bg-amber-500/15 text-amber-500'
                                  : 'bg-slate-500/15 text-slate-400'
                              }`}
                            >
                              {entry.coin_type}
                            </span>
                          </td>
                          <td className="px-4 py-3 capitalize">
                            {(() => {
                              const myId = auth?.user?.id ?? parseJwt(auth?.token || '')?.id
                              const isMe = myId !== undefined && myId !== null && String(entry.user_id) === String(myId)
                              return isMe ? (
                                <span className="font-semibold">
                                  {entry.created_by || 'admin'} <span className={`font-normal ${muted}`}>(you)</span>
                                </span>
                              ) : (
                                <>
                                  {entry.created_by || 'admin'} <span className={muted}>#{entry.user_id}</span>
                                </>
                              )
                            })()}
                          </td>
                          <td className="px-4 py-3 font-bold">{Number(entry.coin || 0).toLocaleString()}</td>
                          <td className={`px-4 py-3 ${muted}`}>{entry.note || '—'}</td>
                          <td className={`px-4 py-3 ${muted}`}>
                            {entry.created_at ? new Date(entry.created_at).toLocaleString() : '—'}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => handleDeleteBankEntry(entry.bank_uid)}
                              className="p-1.5 rounded-lg bg-rose-500/15 text-rose-500 cursor-pointer"
                              title="Delete entry"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                      {filteredBank.length === 0 && (
                        <tr>
                          <td colSpan={7} className={`px-4 py-10 text-center ${muted}`}>
                            No {bankFilterCoinType} coin generation entries yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )
        })()}

        {/* Team Management (Agent, Support, Management) */}
        {tab === 'team' && (() => {
          const filteredTeam = teamMembers.filter((m) => {
            if (teamFilterRole !== 'all' && String(m.role || '').toLowerCase() !== teamFilterRole) return false
            if (teamFilterStatus !== 'all' && String(m.approval_status || '').toLowerCase() !== teamFilterStatus) return false
            return true
          })
          return (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  {(['all', 'agent', 'support', 'management'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setTeamFilterRole(r)}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-bold capitalize cursor-pointer ${
                        teamFilterRole === r
                          ? 'bg-[#007AFF] text-white'
                          : isDark ? 'bg-white/10 text-slate-300' : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                  <span className={`mx-1 text-xs ${muted}`}>|</span>
                  {(['all', 'pending', 'approved', 'rejected'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setTeamFilterStatus(st)}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-bold capitalize cursor-pointer ${
                        teamFilterStatus === st
                          ? st === 'pending'
                            ? 'bg-amber-500 text-white'
                            : st === 'approved'
                              ? 'bg-emerald-500 text-white'
                              : st === 'rejected'
                                ? 'bg-rose-500 text-white'
                                : 'bg-[#007AFF] text-white'
                          : isDark ? 'bg-white/10 text-slate-300' : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={loadTeamMembers}
                  disabled={teamLoading}
                  className="px-3 py-1.5 rounded-xl bg-[#007AFF]/15 text-[#007AFF] text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${teamLoading ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
              </div>

              <div className={`rounded-2xl overflow-hidden ${card}`}>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className={isDark ? 'bg-white/5 text-slate-400' : 'bg-slate-50 text-slate-500'}>
                      <tr>
                        <th className="px-4 py-3 font-bold">Member</th>
                        <th className="px-4 py-3 font-bold">Role</th>
                        <th className="px-4 py-3 font-bold">Location / Tribe</th>
                        <th className="px-4 py-3 font-bold">Status</th>
                        <th className="px-4 py-3 font-bold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/5 dark:divide-white/10">
                      {filteredTeam.map((m) => {
                        const avatar = normalizeImageUrl(m.profile_image)
                        const status = String(m.approval_status || 'pending').toLowerCase()
                        return (
                          <tr key={m.id || m.team_uid} className={isDark ? 'hover:bg-white/5' : 'hover:bg-slate-50'}>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2.5">
                                {avatar ? (
                                  <img src={avatar} alt="" className="w-8 h-8 rounded-full object-cover shrink-0" />
                                ) : (
                                  <div className="w-8 h-8 rounded-full bg-[#007AFF]/15 text-[#007AFF] flex items-center justify-center font-bold shrink-0">
                                    {String(m.name || 'T').charAt(0).toUpperCase()}
                                  </div>
                                )}
                                <div>
                                  <div className="font-bold">{m.name}</div>
                                  <div className={`text-[10px] font-mono ${muted}`}>
                                    {m.team_uid} · {m.phone_number}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3 capitalize font-semibold">{m.role}</td>
                            <td className={`px-4 py-3 ${muted}`}>
                              {m.country || '—'} · {m.home_town || '—'} · {m.tribe || '—'}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                                  status === 'approved'
                                    ? 'bg-emerald-500/15 text-emerald-500'
                                    : status === 'rejected'
                                      ? 'bg-rose-500/15 text-rose-500'
                                      : 'bg-amber-500/15 text-amber-500'
                                }`}
                              >
                                {status}
                              </span>
                              {m.rejection_reason && (
                                <div className="text-[10px] text-rose-400 mt-0.5">{m.rejection_reason}</div>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center justify-end gap-1.5">
                                {status !== 'approved' && (
                                  <button
                                    type="button"
                                    onClick={() => handleApproveTeam(m.id, m.name)}
                                    className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-500 font-bold text-[11px] cursor-pointer"
                                  >
                                    Approve
                                  </button>
                                )}
                                {status !== 'rejected' && (
                                  <button
                                    type="button"
                                    onClick={() => handleRejectTeam(m.id, m.name)}
                                    className="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-500 font-bold text-[11px] cursor-pointer"
                                  >
                                    Reject
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleDeleteTeam(m.id, m.name)}
                                  className="p-1.5 rounded-lg bg-rose-500/15 text-rose-500 cursor-pointer"
                                  title="Delete team member"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                      {filteredTeam.length === 0 && (
                        <tr>
                          <td colSpan={5} className={`px-4 py-10 text-center ${muted}`}>
                            No team members found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )
        })()}
      </main>

      {/* Product Create/Edit Modal */}
      {productModalOpen && (
        <div
          className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setProductModalOpen(false)}
        >
          <form
            onSubmit={handleSaveProduct}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-lg rounded-3xl p-5 space-y-3.5 my-auto ${card}`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black">
                {productForm.product_uid ? `Edit ${productForm.product_uid}` : 'Create Product'}
              </h3>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Media upload */}
            <label className="block cursor-pointer">
              <div
                className={`rounded-2xl border-2 border-dashed p-3 flex flex-col items-center justify-center gap-2 ${
                  isDark ? 'border-white/20 bg-white/5' : 'border-slate-300 bg-slate-50'
                }`}
              >
                {productForm.previews.length > 0 ? (
                  <div className="flex flex-wrap gap-2 justify-center">
                    {productForm.previews.map((item, idx) =>
                      item.isVideo ? (
                        <video
                          key={idx}
                          src={item.url}
                          autoPlay
                          loop
                          muted
                          playsInline
                          preload="metadata"
                          className="w-16 h-16 rounded-lg object-cover bg-black"
                        />
                      ) : (
                        <img key={idx} src={item.url} alt="" className="w-16 h-16 rounded-lg object-cover" />
                      )
                    )}
                  </div>
                ) : (
                  <div className={`flex flex-col items-center gap-1 py-2 text-xs ${muted}`}>
                    <Upload className="w-5 h-5" />
                    <span>Upload up to 6 product images / videos</span>
                  </div>
                )}
              </div>
              <input
                type="file"
                accept="image/*,video/*"
                multiple
                className="hidden"
                onChange={(e) => {
                  const files = Array.from(e.target.files || []).slice(0, 6)
                  if (files.length > 0) {
                    setProductForm((prev) => ({
                      ...prev,
                      files,
                      previews: files.map((f) => ({
                        url: URL.createObjectURL(f),
                        isVideo: f.type.startsWith('video/'),
                      })),
                    }))
                  }
                }}
              />
            </label>

            {productForm.files.length > 0 && (() => {
              const total = productForm.files.reduce((sum, f) => sum + f.size, 0)
              const willCompress = total > MAX_TOTAL_UPLOAD_BYTES
              return (
                <p className={`text-[11px] font-medium ${willCompress ? 'text-amber-500' : muted}`}>
                  Selected {productForm.files.length} file{productForm.files.length > 1 ? 's' : ''} ({formatBytes(total)})
                  {willCompress
                    ? ' — large files will be automatically compressed/trimmed to fit under the upload limit.'
                    : ''}
                </p>
              )
            })()}

            {productForm.product_uid && (
              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={productForm.replace_media}
                  onChange={(e) => setProductForm((p) => ({ ...p, replace_media: e.target.checked }))}
                />
                <span>Replace existing media on upload</span>
              </label>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={`block text-[11px] font-bold mb-1 ${muted}`}>Name *</label>
                <input
                  type="text"
                  value={productForm.name}
                  onChange={(e) => setProductForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Pro Domino Set"
                  className={`w-full rounded-xl px-3 py-2 text-xs outline-none ${inputCls}`}
                />
              </div>
              <div>
                <label className={`block text-[11px] font-bold mb-1 ${muted}`}>Category *</label>
                <input
                  type="text"
                  value={productForm.category}
                  onChange={(e) => setProductForm((p) => ({ ...p, category: e.target.value }))}
                  placeholder="Board Games"
                  className={`w-full rounded-xl px-3 py-2 text-xs outline-none ${inputCls}`}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className={`block text-[11px] font-bold mb-1 ${muted}`}>Country *</label>
                <input
                  type="text"
                  value={productForm.country}
                  onChange={(e) => setProductForm((p) => ({ ...p, country: e.target.value }))}
                  className={`w-full rounded-xl px-3 py-2 text-xs outline-none ${inputCls}`}
                />
              </div>
              <div>
                <label className={`block text-[11px] font-bold mb-1 ${muted}`}>Type</label>
                <select
                  value={productForm.product_type}
                  onChange={(e) =>
                    setProductForm((p) => ({ ...p, product_type: e.target.value as 'physical' | 'digital' }))
                  }
                  className={`w-full rounded-xl px-3 py-2 text-xs outline-none ${inputCls}`}
                >
                  <option value="physical">physical</option>
                  <option value="digital">digital</option>
                </select>
              </div>
              <div>
                <label className={`block text-[11px] font-bold mb-1 ${muted}`}>Quantity</label>
                <input
                  type="number"
                  min={0}
                  value={productForm.quantity}
                  onChange={(e) => setProductForm((p) => ({ ...p, quantity: e.target.value }))}
                  className={`w-full rounded-xl px-3 py-2 text-xs outline-none ${inputCls}`}
                />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2">
              <div>
                <label className={`block text-[11px] font-bold mb-1 ${muted}`}>Currency</label>
                <input
                  type="text"
                  value={productForm.currency}
                  onChange={(e) => setProductForm((p) => ({ ...p, currency: e.target.value }))}
                  placeholder="USD"
                  className={`w-full rounded-xl px-2.5 py-2 text-xs outline-none ${inputCls}`}
                />
              </div>
              <div>
                <label className={`block text-[11px] font-bold mb-1 ${muted}`}>Price *</label>
                <input
                  type="number"
                  step="0.01"
                  min={0}
                  value={productForm.price}
                  onChange={(e) => setProductForm((p) => ({ ...p, price: e.target.value }))}
                  placeholder="29.99"
                  className={`w-full rounded-xl px-2.5 py-2 text-xs outline-none ${inputCls}`}
                />
              </div>
              <div>
                <label className={`block text-[11px] font-bold mb-1 ${muted}`}>Discount</label>
                <input
                  type="number"
                  step="0.01"
                  min={0}
                  value={productForm.discount}
                  onChange={(e) => setProductForm((p) => ({ ...p, discount: e.target.value }))}
                  className={`w-full rounded-xl px-2.5 py-2 text-xs outline-none ${inputCls}`}
                />
              </div>
              <div>
                <label className={`block text-[11px] font-bold mb-1 ${muted}`}>Type</label>
                <select
                  value={productForm.discount_type}
                  onChange={(e) =>
                    setProductForm((p) => ({ ...p, discount_type: e.target.value as 'flat' | 'percent' }))
                  }
                  className={`w-full rounded-xl px-2 py-2 text-xs outline-none ${inputCls}`}
                >
                  <option value="percent">%</option>
                  <option value="flat">flat</option>
                </select>
              </div>
            </div>

            <div>
              <label className={`block text-[11px] font-bold mb-1 ${muted}`}>Description</label>
              <textarea
                rows={2}
                value={productForm.description}
                onChange={(e) => setProductForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="Optional product details..."
                className={`w-full rounded-xl px-3 py-2 text-xs outline-none resize-none ${inputCls}`}
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={productForm.is_active}
                onChange={(e) => setProductForm((p) => ({ ...p, is_active: e.target.checked }))}
              />
              <span>Active (visible in store)</span>
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                  isDark ? 'bg-white/10 text-slate-200' : 'bg-slate-100 text-slate-700'
                }`}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={productSaving}
                className="px-4 py-2 rounded-xl bg-[#007AFF] hover:bg-[#0066D6] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {productSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {productSaving && productUploadStatus
                  ? productUploadStatus
                  : productForm.product_uid
                    ? 'Save Changes'
                    : 'Create Product'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Banner Create/Edit Modal */}
      {bannerModalOpen && (
        <div
          className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setBannerModalOpen(false)}
        >
          <form
            onSubmit={handleSaveBanner}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md rounded-3xl p-5 space-y-4 ${card}`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black">{bannerForm.id ? 'Edit Banner' : 'Create Banner'}</h3>
              <button
                type="button"
                onClick={() => setBannerModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <label className="block cursor-pointer">
              <div className={`aspect-[16/8] rounded-2xl border-2 border-dashed flex items-center justify-center overflow-hidden ${
                isDark ? 'border-white/20 bg-white/5' : 'border-slate-300 bg-slate-50'
              }`}>
                {bannerForm.preview ? (
                  <img src={bannerForm.preview} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <div className={`flex flex-col items-center gap-1 text-xs ${muted}`}>
                    <Upload className="w-5 h-5" />
                    <span>Click to upload banner image</span>
                  </div>
                )}
              </div>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0] || null
                  if (file) {
                    setBannerForm((prev) => ({
                      ...prev,
                      file,
                      preview: URL.createObjectURL(file),
                    }))
                  }
                }}
              />
            </label>

            <div>
              <label className={`block text-[11px] font-bold mb-1 ${muted}`}>Title</label>
              <input
                type="text"
                value={bannerForm.title}
                onChange={(e) => setBannerForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="Summer Tournament"
                className={`w-full rounded-xl px-3 py-2 text-xs outline-none ${inputCls}`}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={`block text-[11px] font-bold mb-1 ${muted}`}>Position</label>
                <select
                  value={bannerForm.position}
                  onChange={(e) => setBannerForm((p) => ({ ...p, position: e.target.value }))}
                  className={`w-full rounded-xl px-3 py-2 text-xs outline-none ${inputCls}`}
                >
                  <option value="home_top">home_top</option>
                  <option value="room_top">room_top</option>
                  <option value="moment_top">moment_top</option>
                </select>
              </div>
              <div className="flex items-end pb-1">
                <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={bannerForm.is_active}
                    onChange={(e) => setBannerForm((p) => ({ ...p, is_active: e.target.checked }))}
                  />
                  <span>Active</span>
                </label>
              </div>
            </div>

            <div>
              <label className={`block text-[11px] font-bold mb-1 ${muted}`}>Redirect URL (optional)</label>
              <input
                type="text"
                value={bannerForm.redirect_url}
                onChange={(e) => setBannerForm((p) => ({ ...p, redirect_url: e.target.value }))}
                placeholder="https://..."
                className={`w-full rounded-xl px-3 py-2 text-xs outline-none ${inputCls}`}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setBannerModalOpen(false)}
                className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                  isDark ? 'bg-white/10 text-slate-200' : 'bg-slate-100 text-slate-700'
                }`}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={bannerSaving}
                className="px-4 py-2 rounded-xl bg-[#007AFF] hover:bg-[#0066D6] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {bannerSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {bannerForm.id ? 'Save Changes' : 'Create Banner'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

export default AdminDashboardPage
