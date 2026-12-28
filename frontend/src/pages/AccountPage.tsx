import React, { useState, useEffect } from 'react'
import {
  Edit2,
  Copy,
  Check,
  Eye,
  Zap,
  Wallet,
  Tag,
  Crown,
  Star,
  Rocket,
  Gift,
  Shield,
  Gem,
  ShoppingBag,
  ChevronRight,
  LogOut,
  Ban,
  Flag,
  X,
  Coins,
  MapPin,
} from 'lucide-react'
import { FlagEG } from '../components/common/SvgIcons'
import {
  getStoredAuth,
  setStoredAuth,
  clearStoredAuth,
  getAuthToken,
  normalizeImageUrl,
  parseJwt,
  viewAllUsers,
  getBlockedUsersApi,
  unblockUserApi,
  getMyReportsApi,
  getAgentMyCoinsApi,
  createBankCoinApi,
  addUserDetailsApi,
  getMyUserDetailsApi,
  updateMyUserDetailsApi,
  deleteMyUserDetailsApi,
} from '../services/api'
import { EditProfilePage } from './EditProfilePage'
import { ShopPage } from './ShopPage'

interface AccountPageProps {
  user?: any
  coins?: number
  gems?: number
  onTopUpCoins?: (amount: number) => void
  onLogout?: () => void
  onUpdateUser?: (updatedUser: any) => void
}

interface MenuItem {
  id: string
  icon: React.FC<{ className?: string }>
  iconColor: string
  label: string
  badgeText?: string
  badgeColor?: string
  isUnread?: boolean
}

export const AccountPage: React.FC<AccountPageProps> = ({
  user,
  coins: _coins = 25400,
  gems: _gems = 180,
  onLogout,
  onUpdateUser,
}) => {
  const [currentUser, setCurrentUser] = useState<any>(() => {
    return user || getStoredAuth()?.user || null
  })
  const [copiedId, setCopiedId] = useState(false)
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [isShopOpen, setIsShopOpen] = useState(false)
  const [isBlockedModalOpen, setIsBlockedModalOpen] = useState(false)
  const [blockedUsers, setBlockedUsers] = useState<any[]>([])
  const [isReportsModalOpen, setIsReportsModalOpen] = useState(false)
  const [myReports, setMyReports] = useState<any[]>([])
  const [isBankModalOpen, setIsBankModalOpen] = useState(false)
  const [agentCoins, setAgentCoins] = useState<any | null>(null)
  const [agentCoinsLoading, setAgentCoinsLoading] = useState(false)
  const [bankCoinType, setBankCoinType] = useState<'gold' | 'silver'>('gold')
  const [bankCoinQty, setBankCoinQty] = useState('')
  const [bankRate, setBankRate] = useState('')
  const [bankBusy, setBankBusy] = useState(false)
  const [bankMsg, setBankMsg] = useState<string | null>(null)
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false)
  const [addressLoading, setAddressLoading] = useState(false)
  const [addressSaving, setAddressSaving] = useState(false)
  const [hasExistingAddress, setHasExistingAddress] = useState(false)
  const [addressMsg, setAddressMsg] = useState<string | null>(null)
  const [addressForm, setAddressForm] = useState({
    primary_address: '',
    primary_landmark: '',
    primary_city: '',
    primary_state: '',
    primary_pincode: '',
    primary_contact_no: '',
    secondary_address: '',
    secondary_landmark: '',
    secondary_city: '',
    secondary_state: '',
    secondary_pincode: '',
    secondary_contact_no: '',
  })

  const openAddressModal = () => {
    setIsAddressModalOpen(true)
    setAddressMsg(null)
    const token = getAuthToken()
    if (!token) return
    setAddressLoading(true)
    getMyUserDetailsApi(token)
      .then((res: any) => {
        const d = res?.details || res?.data || null
        if (d && d.primary_address) {
          setHasExistingAddress(true)
          setAddressForm({
            primary_address: d.primary_address || '',
            primary_landmark: d.primary_landmark || '',
            primary_city: d.primary_city || '',
            primary_state: d.primary_state || '',
            primary_pincode: d.primary_pincode || '',
            primary_contact_no: d.primary_contact_no || '',
            secondary_address: d.secondary_address || '',
            secondary_landmark: d.secondary_landmark || '',
            secondary_city: d.secondary_city || '',
            secondary_state: d.secondary_state || '',
            secondary_pincode: d.secondary_pincode || '',
            secondary_contact_no: d.secondary_contact_no || '',
          })
        } else {
          setHasExistingAddress(false)
        }
      })
      .catch(() => {
        setHasExistingAddress(false)
      })
      .finally(() => setAddressLoading(false))
  }

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault()
    const token = getAuthToken()
    if (!token) return
    if (
      !addressForm.primary_address.trim() ||
      !addressForm.primary_landmark.trim() ||
      !addressForm.primary_city.trim() ||
      !addressForm.primary_state.trim() ||
      !addressForm.primary_pincode.trim() ||
      !addressForm.primary_contact_no.trim()
    ) {
      setAddressMsg('All primary address fields are required.')
      return
    }
    setAddressSaving(true)
    setAddressMsg(null)
    try {
      const fn = hasExistingAddress ? updateMyUserDetailsApi : addUserDetailsApi
      await fn(addressForm, token)
      setHasExistingAddress(true)
      setAddressMsg(hasExistingAddress ? 'Address updated successfully.' : 'Address saved successfully.')
    } catch (err: any) {
      setAddressMsg(err?.message || 'Failed to save address.')
    } finally {
      setAddressSaving(false)
    }
  }

  const handleDeleteAddress = async () => {
    const token = getAuthToken()
    if (!token) return
    if (!window.confirm('Delete your saved address details?')) return
    setAddressSaving(true)
    setAddressMsg(null)
    try {
      await deleteMyUserDetailsApi(token)
      setHasExistingAddress(false)
      setAddressForm({
        primary_address: '',
        primary_landmark: '',
        primary_city: '',
        primary_state: '',
        primary_pincode: '',
        primary_contact_no: '',
        secondary_address: '',
        secondary_landmark: '',
        secondary_city: '',
        secondary_state: '',
        secondary_pincode: '',
        secondary_contact_no: '',
      })
      setAddressMsg('Address deleted.')
    } catch (err: any) {
      setAddressMsg(err?.message || 'Failed to delete address.')
    } finally {
      setAddressSaving(false)
    }
  }

  const currentRole = String(
    currentUser?.role || parseJwt(getAuthToken() || '')?.role || 'user'
  ).toLowerCase()
  const canMintCoins = currentRole === 'agent' || currentRole === 'admin'

  const fetchAgentCoins = () => {
    const token = getAuthToken()
    if (!token) return
    setAgentCoinsLoading(true)
    setBankMsg(null)
    getAgentMyCoinsApi(token)
      .then((res: any) => setAgentCoins(res?.data || res || null))
      .catch((err: any) => {
        setAgentCoins(null)
        setBankMsg(err?.message || 'Bank API is not mounted yet on the server.')
      })
      .finally(() => setAgentCoinsLoading(false))
  }

  const handleAgentCreateCoin = async (e: React.FormEvent) => {
    e.preventDefault()
    const token = getAuthToken()
    if (!token) return
    const coinNum = Number(bankCoinQty)
    const rateNum = Number(bankRate)
    if (!Number.isSafeInteger(coinNum) || coinNum <= 0) {
      setBankMsg('Coins must be a positive whole number.')
      return
    }
    if (!Number.isFinite(rateNum) || rateNum <= 0) {
      setBankMsg('Rate per coin must be a positive number.')
      return
    }
    setBankBusy(true)
    setBankMsg(null)
    try {
      const res: any = await createBankCoinApi(
        { coin_type: bankCoinType, coin: coinNum, rate_per_coin: rateNum },
        token
      )
      const created = res?.data || res
      setBankCoinQty('')
      setBankRate('')
      setBankMsg(`Created ${coinNum.toLocaleString()} ${bankCoinType} coins (${created?.bank_uid || 'OK'})`)
      fetchAgentCoins()
    } catch (err: any) {
      setBankMsg(err?.message || 'Failed to create coins')
    } finally {
      setBankBusy(false)
    }
  }

  // Sync when prop updates
  useEffect(() => {
    if (user) {
      setCurrentUser(user)
    }
  }, [user])

  // Realtime Profile Sync with Backend Database on Mount
  useEffect(() => {
    const token = getAuthToken()
    if (!token) return

    async function syncProfile() {
      try {
        const data = await viewAllUsers(token)
        if (data?.users && currentUser) {
          const matched = data.users.find(
            (u: any) =>
              (currentUser.id && u.id === currentUser.id) ||
              (currentUser.user_uid && u.user_uid === currentUser.user_uid) ||
              (currentUser.unique_id && (u.unique_id === currentUser.unique_id || u.user_uid === currentUser.unique_id))
          )
          if (matched) {
            const merged = { ...currentUser, ...matched }
            setCurrentUser(merged)
            setStoredAuth(token, merged, merged.user_uid || merged.unique_id)
            onUpdateUser?.(merged)
          }
        }
      } catch (err) {
        console.debug('Realtime user sync check completed:', err)
      }
    }

    syncProfile()
  }, [])

  const displayName = currentUser?.name || 'Snapchat Player'
  const displayId = currentUser?.user_uid || currentUser?.unique_id || 'G-311060-2026'
  const avatarInitial = displayName.trim().charAt(0).toUpperCase() || 'S'
  const profileImage = normalizeImageUrl(currentUser?.profile_image)

  const handleCopyId = () => {
    navigator.clipboard.writeText(displayId)
    setCopiedId(true)
    setTimeout(() => setCopiedId(false), 2000)
  }

  const handleOpenEdit = () => {
    setIsEditingProfile(true)
  }

  if (isEditingProfile) {
    return (
      <EditProfilePage
        user={currentUser}
        onBack={() => setIsEditingProfile(false)}
        onUpdateUser={(updated) => {
          setCurrentUser(updated)
          onUpdateUser?.(updated)
        }}
      />
    )
  }

  const menuItems: MenuItem[] = [
    {
      id: 'my-moments',
      icon: Zap,
      iconColor: 'text-pink-400',
      label: 'My moments',
    },
    {
      id: 'my-wallet',
      icon: Wallet,
      iconColor: 'text-amber-400',
      label: 'My wallet',
    },
    {
      id: 'offer-center',
      icon: Tag,
      iconColor: 'text-rose-400',
      label: 'Offer Center',
      badgeText: 'To be activated: 0',
      badgeColor: 'text-slate-400 text-xs',
    },
    {
      id: 'vip',
      icon: Crown,
      iconColor: 'text-yellow-400',
      label: 'VIP',
      badgeText: 'Not VIP yet',
      badgeColor: 'text-slate-400 text-xs',
    },
    {
      id: 'mine-benefits',
      icon: Gift,
      iconColor: 'text-orange-400',
      label: 'Mine Benefits',
      badgeText: 'Not Activated',
      badgeColor: 'text-slate-400 text-xs',
    },
    {
      id: 'power-tier',
      icon: Shield,
      iconColor: 'text-amber-500',
      label: 'Power Tier',
    },
    {
      id: 'noble',
      icon: Gem,
      iconColor: 'text-purple-400',
      label: 'Noble',
      badgeText: 'Not yet a noble',
      badgeColor: 'text-slate-400 text-xs',
    },
    {
      id: 'shop',
      icon: ShoppingBag,
      iconColor: 'text-pink-400',
      label: 'Shop',
    },
  ]

  return (
    <div className="relative w-full max-w-[471px] mx-auto select-none bg-[var(--bg-primary)] text-[var(--text-primary)] min-h-screen pb-8 transition-colors duration-200">
      {/* Profile Header Card */}
      <div className="px-4 pt-5 pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            {/* Realtime Dynamic User Avatar */}
            <div className="relative w-16 h-16 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-400 p-0.5 shadow-xl shrink-0 overflow-hidden">
              {profileImage ? (
                <img
                  src={profileImage}
                  alt={displayName}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <div className="w-full h-full rounded-full bg-[#0a382f] flex items-center justify-center text-2xl font-black text-white">
                  {avatarInitial}
                </div>
              )}
            </div>

            {/* Name, Verified Tick & ID */}
            <div className="flex flex-col gap-0.5 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-black text-[var(--text-primary)] truncate max-w-[170px]">
                  {displayName}
                </span>
                {/* Blue Verified Checkmark */}
                <div className="w-4 h-4 rounded-full bg-sky-500 flex items-center justify-center text-white text-[10px] font-bold shrink-0">
                  ✓
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-[var(--text-muted)] font-mono">
                  ID:{displayId}
                </span>
                <button
                  type="button"
                  onClick={handleCopyId}
                  className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                  title="Copy ID"
                >
                  {copiedId ? (
                    <Check className="w-3.5 h-3.5 text-teal-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              {/* Star Rating Badges */}
              <div className="flex items-center gap-1 text-amber-400">
                <Star className="w-3.5 h-3.5 fill-amber-400" />
                <Star className="w-3.5 h-3.5 fill-amber-400" />
              </div>
            </div>
          </div>

          {/* Realtime Edit Profile Button */}
          <button
            type="button"
            onClick={handleOpenEdit}
            className="neu-btn flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold text-[var(--text-primary)] cursor-pointer shrink-0"
          >
            <Edit2 className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>Edit</span>
          </button>
        </div>

        {/* Tribe Banner Card */}
        <div className="neu-card mt-4 rounded-2xl p-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="neu-inset w-11 h-11 rounded-xl flex items-center justify-center text-[var(--accent)]">
              <Shield className="w-5 h-5" />
            </div>
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-black text-[var(--text-primary)]">
                  {currentUser?.clan_name || 'UADA Community Tribe'}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[9.5px]">
                <span className="bg-[var(--accent)] text-white px-2 py-0.5 rounded-full font-bold">
                  {currentUser?.level ? `Lv.${currentUser.level}` : 'Lv.1'}
                </span>
                <span className="neu-inset text-[var(--text-muted)] px-2 py-0.5 rounded-full font-bold">
                  {currentUser?.rank || 'Player'}
                </span>
              </div>
            </div>
          </div>

          <div className="neu-inset w-9 h-9 rounded-full flex items-center justify-center text-[var(--accent)]">
            <Rocket className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Profile Menu Actions List */}
      <div className="px-3.5 space-y-2.5 mt-1">
        {menuItems.map((item) => {
          const Icon = item.icon

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
              if (item.id === 'shop') setIsShopOpen(true)
              else console.debug(`Opening ${item.label}...`)
            }}
              className="neu-card w-full active:scale-[0.99] rounded-2xl px-4 py-3.5 flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-5 h-5 ${item.iconColor}`} />
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  {item.label}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {item.badgeText && (
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      item.badgeColor || 'text-slate-400'
                    }`}
                  >
                    {item.badgeText}
                  </span>
                )}
                <ChevronRight className="w-4 h-4 text-slate-500" />
              </div>
            </button>
          )
        })}

        {/* Agent / Admin Coin Bank */}
        {canMintCoins && (
          <button
            type="button"
            onClick={() => {
              setIsBankModalOpen(true)
              fetchAgentCoins()
            }}
            className="neu-card w-full active:scale-[0.99] rounded-2xl px-4 py-3.5 flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <Coins className="w-5 h-5 text-amber-400" />
              <span className="text-sm font-semibold text-[var(--text-primary)]">
                {currentRole === 'agent' ? 'Agent Coin Bank' : 'Coin Bank'}
              </span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-500" />
          </button>
        )}

        {/* Saved Addresses / User Details (user role only) */}
        {currentRole === 'user' && (
          <button
            type="button"
            onClick={openAddressModal}
            className="neu-card w-full active:scale-[0.99] rounded-2xl px-4 py-3.5 flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <MapPin className="w-5 h-5 text-sky-400" />
              <span className="text-sm font-semibold text-[var(--text-primary)]">Saved Addresses</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-500" />
          </button>
        )}

        {/* Blocked Users & My Reports */}
        <button
          type="button"
          onClick={() => {
            setIsBlockedModalOpen(true)
            const token = getAuthToken()
            if (token) {
              getBlockedUsersApi(token)
                .then((res) => setBlockedUsers(res?.blocked_users || res?.users || res?.data || []))
                .catch(() => setBlockedUsers([]))
            }
          }}
          className="neu-card w-full active:scale-[0.99] rounded-2xl px-4 py-3.5 flex items-center justify-between cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <Ban className="w-5 h-5 text-rose-500" />
            <span className="text-sm font-semibold text-[var(--text-primary)]">Blocked Users</span>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-500" />
        </button>

        <button
          type="button"
          onClick={() => {
            setIsReportsModalOpen(true)
            const token = getAuthToken()
            if (token) {
              getMyReportsApi(token)
                .then((res) => setMyReports(res?.reports || res?.data || []))
                .catch(() => setMyReports([]))
            }
          }}
          className="neu-card w-full active:scale-[0.99] rounded-2xl px-4 py-3.5 flex items-center justify-between cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <Flag className="w-5 h-5 text-amber-500" />
            <span className="text-sm font-semibold text-[var(--text-primary)]">My Reports</span>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-500" />
        </button>

        {/* Realtime Logout Button */}
        {onLogout && (
          <button
            type="button"
            onClick={() => {
              clearStoredAuth()
              onLogout()
            }}
            className="neu-card w-full mt-4 active:scale-[0.98] rounded-2xl px-4 py-3.5 flex items-center justify-center gap-2 text-rose-500 font-bold text-sm cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out / Switch Account</span>
          </button>
        )}
      </div>

      {/* Blocked Users Modal */}
      {isBlockedModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsBlockedModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#07221c] border border-emerald-800/60 rounded-3xl p-4 w-full max-w-sm max-h-[70vh] flex flex-col text-white shadow-2xl"
          >
            <div className="flex items-center justify-between pb-2.5 border-b border-emerald-900/50">
              <h3 className="text-sm font-black flex items-center gap-2">
                <Ban className="w-4 h-4 text-rose-400" />
                <span>Blocked Users</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsBlockedModalOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-3 space-y-2">
              {blockedUsers.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-6">No blocked users.</p>
              ) : (
                blockedUsers.map((bu: any) => {
                  const uid = Number(bu.blocked_id || bu.user_id || bu.id)
                  return (
                    <div
                      key={uid}
                      className="flex items-center justify-between p-2.5 rounded-2xl bg-[#031914] border border-emerald-900/40"
                    >
                      <span className="text-xs font-bold text-white truncate">
                        {bu.name || bu.blocked_name || `User #${uid}`}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const token = getAuthToken()
                          if (token) {
                            unblockUserApi(uid, token).catch(() => {})
                          }
                          setBlockedUsers((prev) =>
                            prev.filter((x) => Number(x.blocked_id || x.user_id || x.id) !== uid)
                          )
                        }}
                        className="px-3 py-1 rounded-full bg-emerald-500/20 hover:bg-emerald-500/30 text-teal-300 text-[11px] font-bold cursor-pointer"
                      >
                        Unblock
                      </button>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* My Reports Modal */}
      {isReportsModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsReportsModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#07221c] border border-emerald-800/60 rounded-3xl p-4 w-full max-w-sm max-h-[70vh] flex flex-col text-white shadow-2xl"
          >
            <div className="flex items-center justify-between pb-2.5 border-b border-emerald-900/50">
              <h3 className="text-sm font-black flex items-center gap-2">
                <Flag className="w-4 h-4 text-amber-400" />
                <span>My Submitted Reports</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsReportsModalOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-3 space-y-2">
              {myReports.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-6">No reports submitted yet.</p>
              ) : (
                myReports.map((rep: any, idx: number) => (
                  <div
                    key={rep.id || idx}
                    className="p-3 rounded-2xl bg-[#031914] border border-emerald-900/40 space-y-1"
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-amber-300">{rep.reason || 'Report'}</span>
                      <span className="text-[10px] text-slate-400">{rep.status || 'Submitted'}</span>
                    </div>
                    {rep.description && (
                      <p className="text-[11px] text-slate-300">{rep.description}</p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
      {isBankModalOpen && (
        <div
          className="fixed inset-0 z-[105] bg-black/60 backdrop-blur-[2px] flex items-end justify-center"
          onClick={() => setIsBankModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[471px] max-h-[82vh] bg-[var(--bg-primary)] text-[var(--text-primary)] rounded-t-[28px] p-4 flex flex-col gap-3.5 overflow-y-auto border-t border-black/10 dark:border-white/10"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black flex items-center gap-2">
                <Coins className="w-4 h-4 text-amber-500" />
                <span>{currentRole === 'agent' ? 'Agent Coin Bank' : 'Coin Bank'}</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsBankModalOpen(false)}
                className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="neu-card rounded-2xl p-3 text-center">
                <div className="text-[10px] font-bold text-[var(--text-muted)] uppercase">Gold</div>
                <div className="text-sm font-black text-amber-500 mt-0.5">
                  {agentCoinsLoading ? '...' : Number(agentCoins?.gold_coins || 0).toLocaleString()}
                </div>
              </div>
              <div className="neu-card rounded-2xl p-3 text-center">
                <div className="text-[10px] font-bold text-[var(--text-muted)] uppercase">Silver</div>
                <div className="text-sm font-black text-slate-400 mt-0.5">
                  {agentCoinsLoading ? '...' : Number(agentCoins?.silver_coins || 0).toLocaleString()}
                </div>
              </div>
              <div className="neu-card rounded-2xl p-3 text-center">
                <div className="text-[10px] font-bold text-[var(--text-muted)] uppercase">Total</div>
                <div className="text-sm font-black text-[var(--accent)] mt-0.5">
                  {agentCoinsLoading ? '...' : Number(agentCoins?.total_coins || 0).toLocaleString()}
                </div>
              </div>
            </div>

            <form onSubmit={handleAgentCreateCoin} className="neu-card rounded-2xl p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black">Mint Coins</span>
                <span className="text-[11px] font-bold text-[var(--accent)]">
                  Total:{' '}
                  {Number(bankCoinQty) > 0 && Number(bankRate) > 0
                    ? (Number(bankCoinQty) * Number(bankRate)).toLocaleString(undefined, { maximumFractionDigits: 2 })
                    : '0'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {(['gold', 'silver'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setBankCoinType(t)}
                    className={`py-2 rounded-xl text-xs font-bold capitalize cursor-pointer ${
                      bankCoinType === t
                        ? t === 'gold'
                          ? 'bg-amber-500 text-white'
                          : 'bg-slate-500 text-white'
                        : 'bg-black/5 dark:bg-white/10 text-[var(--text-primary)]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={bankCoinQty}
                  onChange={(e) => setBankCoinQty(e.target.value)}
                  placeholder="Coins (e.g. 1000)"
                  className="w-full rounded-xl px-3 py-2 text-xs bg-black/5 dark:bg-white/10 outline-none"
                />
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={bankRate}
                  onChange={(e) => setBankRate(e.target.value)}
                  placeholder="Rate (e.g. 10)"
                  className="w-full rounded-xl px-3 py-2 text-xs bg-black/5 dark:bg-white/10 outline-none"
                />
              </div>

              {bankMsg && (
                <p className="text-[11px] font-medium text-amber-500">{bankMsg}</p>
              )}

              <button
                type="submit"
                disabled={bankBusy}
                className="w-full py-2.5 rounded-xl bg-[var(--accent)] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {bankBusy ? 'Creating...' : 'Create Coins'}
              </button>
            </form>
          </div>
        </div>
      )}
      {isAddressModalOpen && (
        <div
          className="fixed inset-0 z-[105] bg-black/60 backdrop-blur-[2px] flex items-end justify-center"
          onClick={() => setIsAddressModalOpen(false)}
        >
          <form
            onSubmit={handleSaveAddress}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[471px] max-h-[85vh] bg-[var(--bg-primary)] text-[var(--text-primary)] rounded-t-[28px] p-4 flex flex-col gap-3 overflow-y-auto border-t border-black/10 dark:border-white/10"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black flex items-center gap-2">
                <MapPin className="w-4 h-4 text-sky-400" />
                <span>Saved Addresses</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsAddressModalOpen(false)}
                className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {addressLoading ? (
              <p className="text-xs text-[var(--text-muted)] text-center py-6">Loading address details...</p>
            ) : (
              <>
                <div className="space-y-2">
                  <div className="text-[11px] font-bold uppercase text-[var(--text-muted)]">Primary Address *</div>
                  <input
                    type="text"
                    placeholder="Street address"
                    value={addressForm.primary_address}
                    onChange={(e) => setAddressForm((p) => ({ ...p, primary_address: e.target.value }))}
                    className="w-full rounded-xl px-3 py-2 text-xs bg-black/5 dark:bg-white/10 outline-none"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Landmark"
                      value={addressForm.primary_landmark}
                      onChange={(e) => setAddressForm((p) => ({ ...p, primary_landmark: e.target.value }))}
                      className="w-full rounded-xl px-3 py-2 text-xs bg-black/5 dark:bg-white/10 outline-none"
                    />
                    <input
                      type="text"
                      placeholder="City"
                      value={addressForm.primary_city}
                      onChange={(e) => setAddressForm((p) => ({ ...p, primary_city: e.target.value }))}
                      className="w-full rounded-xl px-3 py-2 text-xs bg-black/5 dark:bg-white/10 outline-none"
                    />
                    <input
                      type="text"
                      placeholder="State"
                      value={addressForm.primary_state}
                      onChange={(e) => setAddressForm((p) => ({ ...p, primary_state: e.target.value }))}
                      className="w-full rounded-xl px-3 py-2 text-xs bg-black/5 dark:bg-white/10 outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Pincode"
                      value={addressForm.primary_pincode}
                      onChange={(e) => setAddressForm((p) => ({ ...p, primary_pincode: e.target.value }))}
                      className="w-full rounded-xl px-3 py-2 text-xs bg-black/5 dark:bg-white/10 outline-none"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Contact Number"
                    value={addressForm.primary_contact_no}
                    onChange={(e) => setAddressForm((p) => ({ ...p, primary_contact_no: e.target.value }))}
                    className="w-full rounded-xl px-3 py-2 text-xs bg-black/5 dark:bg-white/10 outline-none"
                  />
                </div>

                <div className="space-y-2 pt-2 border-t border-black/5 dark:border-white/10">
                  <div className="text-[11px] font-bold uppercase text-[var(--text-muted)]">Secondary Address (optional)</div>
                  <input
                    type="text"
                    placeholder="Street address"
                    value={addressForm.secondary_address}
                    onChange={(e) => setAddressForm((p) => ({ ...p, secondary_address: e.target.value }))}
                    className="w-full rounded-xl px-3 py-2 text-xs bg-black/5 dark:bg-white/10 outline-none"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Landmark"
                      value={addressForm.secondary_landmark}
                      onChange={(e) => setAddressForm((p) => ({ ...p, secondary_landmark: e.target.value }))}
                      className="w-full rounded-xl px-3 py-2 text-xs bg-black/5 dark:bg-white/10 outline-none"
                    />
                    <input
                      type="text"
                      placeholder="City"
                      value={addressForm.secondary_city}
                      onChange={(e) => setAddressForm((p) => ({ ...p, secondary_city: e.target.value }))}
                      className="w-full rounded-xl px-3 py-2 text-xs bg-black/5 dark:bg-white/10 outline-none"
                    />
                    <input
                      type="text"
                      placeholder="State"
                      value={addressForm.secondary_state}
                      onChange={(e) => setAddressForm((p) => ({ ...p, secondary_state: e.target.value }))}
                      className="w-full rounded-xl px-3 py-2 text-xs bg-black/5 dark:bg-white/10 outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Pincode"
                      value={addressForm.secondary_pincode}
                      onChange={(e) => setAddressForm((p) => ({ ...p, secondary_pincode: e.target.value }))}
                      className="w-full rounded-xl px-3 py-2 text-xs bg-black/5 dark:bg-white/10 outline-none"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Contact Number"
                    value={addressForm.secondary_contact_no}
                    onChange={(e) => setAddressForm((p) => ({ ...p, secondary_contact_no: e.target.value }))}
                    className="w-full rounded-xl px-3 py-2 text-xs bg-black/5 dark:bg-white/10 outline-none"
                  />
                </div>

                {addressMsg && (
                  <p className="text-[11px] font-medium text-sky-400">{addressMsg}</p>
                )}

                <div className="flex gap-2 pt-1">
                  {hasExistingAddress && (
                    <button
                      type="button"
                      disabled={addressSaving}
                      onClick={handleDeleteAddress}
                      className="px-4 py-2.5 rounded-xl bg-rose-500/15 text-rose-500 text-xs font-bold cursor-pointer disabled:opacity-50"
                    >
                      Delete
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={addressSaving}
                    className="flex-1 py-2.5 rounded-xl bg-[var(--accent)] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    {addressSaving ? 'Saving...' : hasExistingAddress ? 'Update Address' : 'Save Address'}
                  </button>
                </div>
              </>
            )}
          </form>
        </div>
      )}
      {isShopOpen && <ShopPage onClose={() => setIsShopOpen(false)} />}
    </div>
  )
}
