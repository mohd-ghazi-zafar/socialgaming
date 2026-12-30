import React, { useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Ban,
  ClipboardList,
  Shield,
  VolumeX,
  Image as ImageIcon,
  Coins,
  Eraser,
  Palette,
  Search,
  UserCheck,
  X,
} from 'lucide-react'
import './roomEffects.css'

export interface RoomSettingsState {
  highQualitySound: boolean
  applyMicRule: 'anyone' | 'followers' | 'approval'
  enableCamera: boolean
  cameraApplyRule: 'anyone' | 'admins' | 'off'
  screenRecordingProtection: boolean
  saluteAutoLaunch: boolean
  entryPolicy: 'open' | 'pin' | 'members_only'
  micPolicy: 'open' | 'approval_only' | 'host_admin'
  chatPolicy: 'enabled' | 'followers_only' | 'muted'
  luckyBagPolicy: 'everyone' | 'members' | 'host_admin'
  acceptRoomLinkInvite: boolean
}

export const DEFAULT_ROOM_SETTINGS: RoomSettingsState = {
  highQualitySound: true,
  applyMicRule: 'anyone',
  enableCamera: true,
  cameraApplyRule: 'anyone',
  screenRecordingProtection: false,
  saluteAutoLaunch: true,
  entryPolicy: 'open',
  micPolicy: 'open',
  chatPolicy: 'enabled',
  luckyBagPolicy: 'everyone',
  acceptRoomLinkInvite: true,
}

export interface AdminRecordEntry {
  id: string
  actor: string
  action: string
  time: string
}

export interface AdminPermissionEntry {
  userId: number
  name: string
  canMute: boolean
  canKick: boolean
  canLockSeat: boolean
  canEditAnnouncement: boolean
  canManageTheme: boolean
}

type SubScreen =
  | 'main'
  | 'name'
  | 'cover'
  | 'bonus'
  | 'mute_list'
  | 'admin_permissions'

interface RoomSettingsModalProps {
  open: boolean
  isDark: boolean
  roomTitle: string
  roomAnnouncement: string
  seatCount: number
  coverPreview?: string | null
  settings: RoomSettingsState
  mutedMembers: { id: number; name: string }[]
  admins: AdminPermissionEntry[]
  onClose: () => void
  onUpdateSettings: (patch: Partial<RoomSettingsState>, label: string) => void
  onRenameRoom: (newName: string) => void
  onPickCover: (presetGradient: string, label: string) => void
  onOpenAnnouncement: () => void
  onOpenAddSeats: () => void
  onOpenThemePicker: () => void
  onClearChat: () => void
  onOpenBlacklist: () => void
  onOpenAdminRecords: () => void
  onUnmuteMember: (userId: number) => void
  onToggleAdminPerm: (
    userId: number,
    key: keyof Omit<AdminPermissionEntry, 'userId' | 'name'>
  ) => void
}

const COVER_PRESETS = [
  { id: 'emerald', label: 'Emerald Night', gradient: 'linear-gradient(135deg,#042f2e,#0f766e)' },
  { id: 'royal', label: 'Royal Violet', gradient: 'linear-gradient(135deg,#3b0764,#7c3aed)' },
  { id: 'sunset', label: 'Coral Sunset', gradient: 'linear-gradient(135deg,#be123c,#f59e0b)' },
  { id: 'ocean', label: 'Deep Ocean', gradient: 'linear-gradient(135deg,#0c4a6e,#06b6d4)' },
]

const Toggle: React.FC<{ checked: boolean; onChange: (val: boolean) => void }> = ({
  checked,
  onChange,
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
      checked ? 'bg-emerald-500' : 'bg-slate-400/50'
    }`}
  >
    <span
      className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
        checked ? 'left-[22px]' : 'left-0.5'
      }`}
    />
  </button>
)

export const RoomSettingsModal: React.FC<RoomSettingsModalProps> = ({
  open,
  isDark,
  roomTitle,
  roomAnnouncement,
  seatCount,
  coverPreview,
  settings,
  mutedMembers,
  admins,
  onClose,
  onUpdateSettings,
  onRenameRoom,
  onPickCover,
  onOpenAnnouncement,
  onOpenAddSeats,
  onOpenThemePicker,
  onClearChat,
  onOpenBlacklist,
  onOpenAdminRecords,
  onUnmuteMember,
  onToggleAdminPerm,
}) => {
  const [sub, setSub] = useState<SubScreen>('main')
  const [nameDraft, setNameDraft] = useState(roomTitle)
  const [muteSearch, setMuteSearch] = useState('')
  const [optionSheet, setOptionSheet] = useState<{
    title: string
    options: { value: string; label: string }[]
    current: string
    onSelect: (val: string) => void
  } | null>(null)

  if (!open) return null

  const cardClass = isDark ? 'bg-[#07241C]' : 'bg-white'
  const dividerClass = isDark ? 'border-white/10' : 'border-black/5'
  const rowBase =
    'w-full h-[56px] px-5 flex items-center justify-between cursor-pointer active:bg-black/[0.03] dark:active:bg-white/[0.04]'

  const goBack = () => {
    if (sub !== 'main') setSub('main')
    else onClose()
  }

  const labelFor = (val: string) =>
    val.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())

  return (
    <div
      className={`fixed inset-0 z-[112] w-full max-w-[471px] mx-auto flex flex-col cn-slide-in-right ${
        isDark ? 'bg-[#041B15] text-white' : 'bg-[#F5F7F9] text-[#303030]'
      }`}
    >
      {/* Top App Bar */}
      <div
        className={`h-14 px-3 flex items-center gap-2 shrink-0 border-b ${cardClass} ${dividerClass}`}
      >
        <button
          type="button"
          onClick={goBack}
          className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5 stroke-[2.25]" />
        </button>
        <h2 className="text-[17px] font-bold">
          {sub === 'main' && 'Room Settings'}
          {sub === 'name' && 'Room Name'}
          {sub === 'cover' && 'Room Cover'}
          {sub === 'bonus' && 'Room Bonus'}
          {sub === 'mute_list' && 'Mute List'}
          {sub === 'admin_permissions' && 'Admin Permissions'}
        </h2>
      </div>

      {/* Main Settings List (all items from activity_voice_room_settings.xml) */}
      {sub === 'main' && (
        <div className="flex-1 overflow-y-auto pb-10">
          {/* Group 1: Cover, Name, Announcement */}
          <div className={`mt-2 ${cardClass}`}>
            <button
              type="button"
              onClick={() => setSub('cover')}
              className={`w-full h-[76px] px-5 flex items-center justify-between border-b ${dividerClass} cursor-pointer`}
            >
              <span className="text-[14px] font-medium">Room Cover</span>
              <span className="flex items-center gap-2">
                <span
                  className="w-12 h-12 rounded-lg overflow-hidden flex items-center justify-center bg-emerald-600/30"
                  style={coverPreview ? { background: coverPreview } : undefined}
                >
                  {!coverPreview && <ImageIcon className="w-5 h-5 opacity-70" />}
                </span>
                <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setNameDraft(roomTitle)
                setSub('name')
              }}
              className={`${rowBase} border-b ${dividerClass}`}
            >
              <span className="text-[14px] font-medium">Room Name</span>
              <span className="flex items-center gap-2 max-w-[55%]">
                <span className="text-[13px] font-bold truncate">{roomTitle}</span>
                <ChevronRight className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenAnnouncement}
              className={rowBase}
            >
              <span className="text-[14px] font-medium">Announcement</span>
              <span className="flex items-center gap-2 max-w-[55%]">
                <span className="text-[13px] font-bold truncate opacity-75">
                  {roomAnnouncement || 'Set notice'}
                </span>
                <ChevronRight className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
              </span>
            </button>
          </div>

          {/* Group 2: Bonus, High Quality Sound, Seats, Mic & Camera */}
          <div className={`mt-2 ${cardClass}`}>
            <button
              type="button"
              onClick={() => setSub('bonus')}
              className={`${rowBase} border-b ${dividerClass}`}
            >
              <span className="text-[14px] font-medium flex items-center gap-2">
                <Coins className="w-4 h-4 text-amber-500" />
                Room Bonus
              </span>
              <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
            </button>

            <div className={`${rowBase} border-b ${dividerClass}`}>
              <span className="text-[14px] font-medium">High Quality Sound</span>
              <Toggle
                checked={settings.highQualitySound}
                onChange={(val) =>
                  onUpdateSettings({ highQualitySound: val }, `High Quality Sound: ${val ? 'On' : 'Off'}`)
                }
              />
            </div>

            <button
              type="button"
              onClick={onOpenAddSeats}
              className={`${rowBase} border-b ${dividerClass}`}
            >
              <span className="text-[14px] font-medium">Number of Seats</span>
              <span className="flex items-center gap-2">
                <span className="text-[13px] font-bold">{seatCount}</span>
                <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                setOptionSheet({
                  title: 'Apply Mic Setting',
                  current: settings.applyMicRule,
                  options: [
                    { value: 'anyone', label: 'Anyone can apply' },
                    { value: 'followers', label: 'Followers only' },
                    { value: 'approval', label: 'Host approval required' },
                  ],
                  onSelect: (val) =>
                    onUpdateSettings(
                      { applyMicRule: val as RoomSettingsState['applyMicRule'] },
                      `Apply Mic Rule: ${labelFor(val)}`
                    ),
                })
              }
              className={`${rowBase} border-b ${dividerClass}`}
            >
              <span className="text-[14px] font-medium">Apply Mic Setting</span>
              <span className="flex items-center gap-2">
                <span className="text-[13px] font-bold">{labelFor(settings.applyMicRule)}</span>
                <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
              </span>
            </button>

            <div className={`${rowBase} border-b ${dividerClass}`}>
              <span className="text-[14px] font-medium">Enable Camera</span>
              <Toggle
                checked={settings.enableCamera}
                onChange={(val) =>
                  onUpdateSettings({ enableCamera: val }, `Camera: ${val ? 'Enabled' : 'Disabled'}`)
                }
              />
            </div>

            <button
              type="button"
              onClick={() =>
                setOptionSheet({
                  title: 'Camera Apply Rule',
                  current: settings.cameraApplyRule,
                  options: [
                    { value: 'anyone', label: 'Anyone on seat' },
                    { value: 'admins', label: 'Host & admins only' },
                    { value: 'off', label: 'Disabled' },
                  ],
                  onSelect: (val) =>
                    onUpdateSettings(
                      { cameraApplyRule: val as RoomSettingsState['cameraApplyRule'] },
                      `Camera Apply Rule: ${labelFor(val)}`
                    ),
                })
              }
              className={`${rowBase} border-b ${dividerClass}`}
            >
              <span className="text-[14px] font-medium">Camera Apply Rule</span>
              <span className="flex items-center gap-2">
                <span className="text-[13px] font-bold">{labelFor(settings.cameraApplyRule)}</span>
                <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
              </span>
            </button>

            <div className={`${rowBase} border-b ${dividerClass}`}>
              <span className="text-[14px] font-medium">Screen Recording Protection</span>
              <Toggle
                checked={settings.screenRecordingProtection}
                onChange={(val) =>
                  onUpdateSettings(
                    { screenRecordingProtection: val },
                    `Screen Protection: ${val ? 'On' : 'Off'}`
                  )
                }
              />
            </div>

            <div className={rowBase}>
              <span className="text-[14px] font-medium">Salute Auto-Launch Mode</span>
              <Toggle
                checked={settings.saluteAutoLaunch}
                onChange={(val) =>
                  onUpdateSettings(
                    { saluteAutoLaunch: val },
                    `Salute Auto-Launch: ${val ? 'On' : 'Off'}`
                  )
                }
              />
            </div>
          </div>

          {/* Group 3: Permissions (Entry, Mic, Text Chat, Lucky Bag) */}
          <div className={`mt-2 ${cardClass}`}>
            <button
              type="button"
              onClick={() =>
                setOptionSheet({
                  title: 'Enter Room Permission',
                  current: settings.entryPolicy,
                  options: [
                    { value: 'open', label: 'Open to everyone' },
                    { value: 'pin', label: 'PIN required' },
                    { value: 'members_only', label: 'Members only' },
                  ],
                  onSelect: (val) =>
                    onUpdateSettings(
                      { entryPolicy: val as RoomSettingsState['entryPolicy'] },
                      `Entry Permission: ${labelFor(val)}`
                    ),
                })
              }
              className={`${rowBase} border-b ${dividerClass}`}
            >
              <span className="text-[14px] font-medium">Enter Room Permission</span>
              <span className="flex items-center gap-2">
                <span className="text-[13px] font-bold">{labelFor(settings.entryPolicy)}</span>
                <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                setOptionSheet({
                  title: 'Mic Permission',
                  current: settings.micPolicy,
                  options: [
                    { value: 'open', label: 'Open' },
                    { value: 'approval_only', label: 'Approval only' },
                    { value: 'host_admin', label: 'Host & admins only' },
                  ],
                  onSelect: (val) =>
                    onUpdateSettings(
                      { micPolicy: val as RoomSettingsState['micPolicy'] },
                      `Mic Permission: ${labelFor(val)}`
                    ),
                })
              }
              className={`${rowBase} border-b ${dividerClass}`}
            >
              <span className="text-[14px] font-medium">Mic Permission</span>
              <span className="flex items-center gap-2">
                <span className="text-[13px] font-bold">{labelFor(settings.micPolicy)}</span>
                <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                setOptionSheet({
                  title: 'Text Chat Permission',
                  current: settings.chatPolicy,
                  options: [
                    { value: 'enabled', label: 'Enabled' },
                    { value: 'followers_only', label: 'Followers only' },
                    { value: 'muted', label: 'Chat muted' },
                  ],
                  onSelect: (val) =>
                    onUpdateSettings(
                      { chatPolicy: val as RoomSettingsState['chatPolicy'] },
                      `Text Chat: ${labelFor(val)}`
                    ),
                })
              }
              className={`${rowBase} border-b ${dividerClass}`}
            >
              <span className="text-[14px] font-medium">Text Chat Permission</span>
              <span className="flex items-center gap-2">
                <span className="text-[13px] font-bold">{labelFor(settings.chatPolicy)}</span>
                <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                setOptionSheet({
                  title: 'Lucky Bag — Who Can Send',
                  current: settings.luckyBagPolicy,
                  options: [
                    { value: 'everyone', label: 'Everyone' },
                    { value: 'members', label: 'Room members' },
                    { value: 'host_admin', label: 'Host & admins' },
                  ],
                  onSelect: (val) =>
                    onUpdateSettings(
                      { luckyBagPolicy: val as RoomSettingsState['luckyBagPolicy'] },
                      `Lucky Bag Sender: ${labelFor(val)}`
                    ),
                })
              }
              className={rowBase}
            >
              <span className="text-[14px] font-medium">Lucky Bag: Who Can Send</span>
              <span className="flex items-center gap-2">
                <span className="text-[13px] font-bold">{labelFor(settings.luckyBagPolicy)}</span>
                <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
              </span>
            </button>
          </div>

          {/* Group 4: Mute List, Room Link Invite, Blacklist, Theme, Clear Chat, Admin Records, Admin Permissions */}
          <div className={`mt-2 ${cardClass}`}>
            <button
              type="button"
              onClick={() => setSub('mute_list')}
              className={`${rowBase} border-b ${dividerClass}`}
            >
              <span className="text-[14px] font-medium flex items-center gap-2">
                <VolumeX className="w-4 h-4 text-amber-500" />
                Mute List
              </span>
              <span className="flex items-center gap-2">
                <span className="text-[12px] font-bold opacity-60">{mutedMembers.length}</span>
                <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
              </span>
            </button>

            <div className={`${rowBase} border-b ${dividerClass}`}>
              <span className="text-[14px] font-medium">Accept Room Link Invite</span>
              <Toggle
                checked={settings.acceptRoomLinkInvite}
                onChange={(val) =>
                  onUpdateSettings(
                    { acceptRoomLinkInvite: val },
                    `Room Link Invite: ${val ? 'On' : 'Off'}`
                  )
                }
              />
            </div>

            <button
              type="button"
              onClick={onOpenBlacklist}
              className={`${rowBase} border-b ${dividerClass}`}
            >
              <span className="text-[14px] font-medium flex items-center gap-2">
                <Ban className="w-4 h-4 text-rose-500" />
                Blacklist
              </span>
              <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
            </button>

            <button
              type="button"
              onClick={onOpenThemePicker}
              className={`${rowBase} border-b ${dividerClass}`}
            >
              <span className="text-[14px] font-medium flex items-center gap-2">
                <Palette className="w-4 h-4 text-fuchsia-500" />
                Room Theme
              </span>
              <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
            </button>

            <button
              type="button"
              onClick={onClearChat}
              className={`${rowBase} border-b ${dividerClass}`}
            >
              <span className="text-[14px] font-medium flex items-center gap-2">
                <Eraser className="w-4 h-4 text-slate-400" />
                Clear Chat
              </span>
              <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
            </button>

            <button
              type="button"
              onClick={onOpenAdminRecords}
              className={`${rowBase} border-b ${dividerClass}`}
            >
              <span className="text-[14px] font-medium flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-[var(--accent)]" />
                Admin Records
              </span>
              <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
            </button>

            <button
              type="button"
              onClick={() => setSub('admin_permissions')}
              className={rowBase}
            >
              <span className="text-[14px] font-medium flex items-center gap-2">
                <Shield className="w-4 h-4 text-emerald-500" />
                Admin Permissions
              </span>
              <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
            </button>
          </div>
        </div>
      )}

      {/* Sub-screen: Room Name Editor */}
      {sub === 'name' && (
        <div className="p-5 space-y-4">
          <input
            type="text"
            value={nameDraft}
            onChange={(e) => setNameDraft(e.target.value)}
            maxLength={40}
            className={`w-full px-4 py-3 rounded-xl text-sm font-semibold border outline-none ${
              isDark
                ? 'bg-[#07241C] border-white/15 text-white'
                : 'bg-white border-black/10 text-slate-900'
            }`}
            placeholder="Enter room name"
          />
          <button
            type="button"
            onClick={() => {
              const trimmed = nameDraft.trim()
              if (trimmed) onRenameRoom(trimmed)
              setSub('main')
            }}
            className="w-full py-3 rounded-xl bg-emerald-500 text-white font-black text-sm cursor-pointer active:scale-95 transition-transform"
          >
            Save Room Name
          </button>
        </div>
      )}

      {/* Sub-screen: Room Cover Picker */}
      {sub === 'cover' && (
        <div className="p-5 grid grid-cols-2 gap-3">
          {COVER_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                onPickCover(preset.gradient, preset.label)
                setSub('main')
              }}
              className="rounded-2xl overflow-hidden border border-white/15 shadow-md cursor-pointer active:scale-95 transition-transform"
            >
              <div className="h-24 w-full" style={{ background: preset.gradient }} />
              <div className={`py-2 text-xs font-bold ${cardClass}`}>{preset.label}</div>
            </button>
          ))}
        </div>
      )}

      {/* Sub-screen: Room Bonus */}
      {sub === 'bonus' && (
        <div className="p-5 space-y-3">
          <div className={`p-4 rounded-2xl ${cardClass}`}>
            <p className="text-sm font-black flex items-center gap-1.5 text-amber-500">
              <Coins className="w-4 h-4" /> Daily Room Bonus Pool
            </p>
            <p className="text-xs opacity-75 mt-1">
              Keep seats active and gifts flowing to unlock bonus coins for the room host and top contributors.
            </p>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              {[
                { label: 'Tier 1', req: '500', reward: '+50' },
                { label: 'Tier 2', req: '2,000', reward: '+250' },
                { label: 'Tier 3', req: '5,000', reward: '+750' },
              ].map((t) => (
                <div
                  key={t.label}
                  className={`p-2.5 rounded-xl ${isDark ? 'bg-white/5' : 'bg-amber-50'}`}
                >
                  <p className="text-[10px] font-bold opacity-65">{t.label}</p>
                  <p className="text-sm font-black text-amber-500">{t.reward} 🪙</p>
                  <p className="text-[9.5px] opacity-60">Goal: {t.req}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Sub-screen: Mute List (ported from activity_room_mutelist.xml) */}
      {sub === 'mute_list' && (
        <div className="flex-1 flex flex-col p-4 overflow-hidden">
          <div
            className={`flex items-center gap-2 px-3 py-2 rounded-xl mb-3 border ${
              isDark ? 'bg-[#07241C] border-white/10' : 'bg-white border-black/10'
            }`}
          >
            <Search className="w-4 h-4 opacity-50" />
            <input
              type="text"
              value={muteSearch}
              onChange={(e) => setMuteSearch(e.target.value)}
              placeholder="Search muted members..."
              className="flex-1 bg-transparent text-xs outline-none"
            />
          </div>
          <div className="flex-1 overflow-y-auto space-y-2">
            {mutedMembers.filter((m) =>
              m.name.toLowerCase().includes(muteSearch.toLowerCase())
            ).length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center opacity-50 text-center">
                <VolumeX className="w-9 h-9 mb-2" />
                <p className="text-sm font-semibold">Mute list is empty</p>
              </div>
            ) : (
              mutedMembers
                .filter((m) => m.name.toLowerCase().includes(muteSearch.toLowerCase()))
                .map((m) => (
                  <div
                    key={m.id}
                    className={`flex items-center justify-between px-4 py-3 rounded-xl ${cardClass}`}
                  >
                    <span className="text-sm font-bold">{m.name}</span>
                    <button
                      type="button"
                      onClick={() => onUnmuteMember(m.id)}
                      className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-500 text-xs font-bold cursor-pointer"
                    >
                      Unmute
                    </button>
                  </div>
                ))
            )}
          </div>
        </div>
      )}

      {/* Sub-screen: Admin Permissions (ported from activity_room_setting_admin_permission.xml) */}
      {sub === 'admin_permissions' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {admins.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center opacity-50 text-center">
              <UserCheck className="w-9 h-9 mb-2" />
              <p className="text-sm font-semibold">No room admins yet</p>
              <p className="text-xs mt-1">Promote a member to Leader from their seat sheet to configure permissions.</p>
            </div>
          ) : (
            admins.map((admin) => (
              <div key={admin.userId} className={`rounded-2xl p-4 space-y-2.5 ${cardClass}`}>
                <p className="text-sm font-black flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-emerald-500" />
                  {admin.name}
                </p>
                {(
                  [
                    ['canMute', 'Can mute members'],
                    ['canKick', 'Can kick from seat'],
                    ['canLockSeat', 'Can lock/unlock seats'],
                    ['canEditAnnouncement', 'Can edit announcement'],
                    ['canManageTheme', 'Can change room theme'],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key} className="flex items-center justify-between">
                    <span className="text-xs font-medium opacity-85">{label}</span>
                    <Toggle
                      checked={admin[key]}
                      onChange={() => onToggleAdminPerm(admin.userId, key)}
                    />
                  </div>
                ))}
              </div>
            ))
          )}
        </div>
      )}

      {/* Option Selector Bottom Sheet */}
      {optionSheet && (
        <div
          className="fixed inset-0 z-[125] bg-black/50 flex items-end justify-center"
          onClick={() => setOptionSheet(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-[471px] rounded-t-3xl p-4 pb-6 ${cardClass}`}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-black">{optionSheet.title}</h3>
              <button
                type="button"
                onClick={() => setOptionSheet(null)}
                className="p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1.5">
              {optionSheet.options.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    optionSheet.onSelect(opt.value)
                    setOptionSheet(null)
                  }}
                  className={`w-full px-4 py-3 rounded-xl text-left text-sm font-semibold cursor-pointer ${
                    optionSheet.current === opt.value
                      ? 'bg-emerald-500/15 text-emerald-500 ring-1 ring-emerald-500/40'
                      : isDark
                      ? 'bg-white/5 hover:bg-white/10'
                      : 'bg-slate-50 hover:bg-slate-100'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
