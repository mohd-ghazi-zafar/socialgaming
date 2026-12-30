
// ============================================================
// ClickNova Play / UADA - Centralized API Client
// ============================================================

// ==================== API CONFIGURATION ====================

export const API_BASE_ROOT = 'https://72-61-235-208.sslip.io';

export const AUTH_BASE_URL = `${API_BASE_ROOT}/api/signuproute`;
export const REPORT_BASE_URL = `${API_BASE_ROOT}/api/report/report`;
export const FOLLOW_BASE_URL = `${API_BASE_ROOT}/api/follow`;
export const BLOCK_BASE_URL = `${API_BASE_ROOT}/api/blockroute`;
export const CHAT_BASE_URL = `${API_BASE_ROOT}/api/chatroute`;
export const MOMENT_BASE_URL = `${API_BASE_ROOT}/api/momentroute`;
export const BANNER_BASE_URL = `${API_BASE_ROOT}/api/banner`;
export const GROUP_BASE_URL = `${API_BASE_ROOT}/api/groupchat`;
export const ROOM_BASE_URL = `${API_BASE_ROOT}/api/rooms`;
export const ROOM_LIVE_BASE_URL = `${API_BASE_ROOT}/api/roomlive`;

export const AUTH_STORAGE_KEY = 'uada_auth_session';

// ==================== IMAGE UTILITIES ====================

export function normalizeImageUrl(url) {
  if (typeof url !== 'string' || !url.trim()) {
    return null;
  }

  const trimmed = url.trim();
  if (trimmed.startsWith('/avatars/')) {
    return trimmed;
  }

  try {
    const parsed = new URL(
      trimmed,
      `${API_BASE_ROOT}/`
    );

    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return null;
    }

    if (
      ['72.61.235.208', '72-61-235-208.sslip.io']
        .includes(parsed.hostname)
    ) {
      return `${API_BASE_ROOT}${parsed.pathname}${parsed.search}${parsed.hash}`;
    }

    return parsed.href;
  } catch {
    return null;
  }
}

// ==================== JWT UTILITIES ====================

export function parseJwt(token) {
  try {
    const part = token
      .split('.')[1]
      .replace(/-/g, '+')
      .replace(/_/g, '/');

    const padded = part.padEnd(
      Math.ceil(part.length / 4) * 4,
      '='
    );

    const bytes = Uint8Array.from(
      atob(padded),
      character => character.charCodeAt(0)
    );

    return JSON.parse(
      new TextDecoder().decode(bytes)
    );
  } catch {
    return null;
  }
}

// ==================== AUTH STORAGE ====================

export function getStoredAuth() {
  try {
    return JSON.parse(
      localStorage.getItem(AUTH_STORAGE_KEY)
    );
  } catch {
    return null;
  }
}

export function setStoredAuth(token, user, unique_id) {
  try {
    const session = {
      token,
      user,
      unique_id:
        unique_id ||
        user?.user_uid ||
        user?.unique_id,
      savedAt: Date.now()
    };

    localStorage.setItem(
      AUTH_STORAGE_KEY,
      JSON.stringify(session)
    );
  } catch (error) {
    console.error('Failed to store auth:', error);
  }
}

export function clearStoredAuth() {
  try {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    localStorage.removeItem('uada_splash_mode');
  } catch (error) {
    console.error('Failed to clear auth:', error);
  }
}

export function getAuthToken() {
  const storedAuth = getStoredAuth();
  const token = storedAuth?.token;

  if (typeof token !== 'string' || !token) {
    return null;
  }

  const claims = parseJwt(token);

  if (
    typeof claims?.exp === 'number' &&
    claims.exp * 1000 <= Date.now()
  ) {
    return null;
  }

  return token;
}

export async function ensureActiveAuthToken() {
  return getAuthToken();
}

// ==================== API ERROR CLASS ====================

export class ApiError extends Error {
  constructor(message, status = 0, data = null) {
    super(message);

    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

// ==================== REQUEST UTILITIES ====================

const id = value => encodeURIComponent(String(value));

const query = (limit, offset) => {
  return new URLSearchParams({
    limit: String(limit),
    offset: String(offset)
  }).toString();
};

async function request(
  url,
  {
    method = 'GET',
    token,
    body,
    authenticated = true,
    timeout = 30000
  } = {}
) {
  const headers = {
    Accept: 'application/json'
  };

  const activeToken = authenticated
    ? token || getAuthToken()
    : null;

  if (activeToken) {
    headers.Authorization = `Bearer ${activeToken}`;
  }

  const options = {
    method,
    headers
  };

  if (body !== undefined) {
    if (
      typeof FormData !== 'undefined' &&
      body instanceof FormData
    ) {
      options.body = body;
    } else {
      headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(body);
    }
  }

  const controller = new AbortController();

  options.signal = controller.signal;

  const timer = setTimeout(() => {
    controller.abort();
  }, timeout);

  try {
    const response = await fetch(url, options);
    const raw = await response.text();

    let data = {};

    if (raw) {
      try {
        data = JSON.parse(raw);
      } catch {
        throw new ApiError(
          `Invalid API response (HTTP ${response.status})`,
          response.status
        );
      }
    }

    if (!response.ok) {
      throw new ApiError(
        data?.message ||
        `Request failed (${response.status})`,
        response.status,
        data
      );
    }

    return data;

  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError(
      error.name === 'AbortError'
        ? 'Request timed out'
        : `Network request failed: ${error.message}`
    );

  } finally {
    clearTimeout(timer);
  }
}

// ==================== HTTP METHODS ====================

const get = (url, token) => {
  return request(url, { token });
};

const post = (url, token, body) => {
  return request(url, {
    method: 'POST',
    token,
    body
  });
};

const put = (url, token, body) => {
  return request(url, {
    method: 'PUT',
    token,
    body
  });
};

const del = (url, token) => {
  return request(url, {
    method: 'DELETE',
    token
  });
};

// ============================================================
// 1. AUTHENTICATION & USER MANAGEMENT
// ============================================================

async function authenticate(path, body) {
  const data = await request(
    `${AUTH_BASE_URL}${path}`,
    {
      method: 'POST',
      body,
      authenticated: false
    }
  );

  if (data?.token && data?.user) {
    setStoredAuth(
      data.token,
      data.user,
      data.unique_id
    );
  }

  return data;
}

// Send phone OTP

export const sendPhoneOtp = phoneNumber => {
  return request(
    `${AUTH_BASE_URL}/auth/phone/send-otp`,
    {
      method: 'POST',
      authenticated: false,
      body: {
        phone_number: String(phoneNumber).trim()
      }
    }
  );
};

// Phone signup

export const signupWithPhone = formData => {
  return authenticate(
    '/auth/phone/signup',
    formData
  );
};

// Login with unique ID

export const loginWithUniqueId = (uniqueId, password) => {
  return authenticate('/auth/login', {
    unique_id: String(uniqueId).trim(),
    password
  });
};

// Social authentication
// Supply genuine provider credentials required by the backend.

export const socialAuth = payload => {
  return authenticate('/auth/social', payload);
};

// Get current user profile

export const getMyProfile = token => {
  return get(
    `${AUTH_BASE_URL}/auth/users/me`,
    token
  );
};

// View all users

export const viewAllUsers = token => {
  return get(
    `${AUTH_BASE_URL}/all_user`,
    token
  );
};

// Edit user

export const editUser = (userId, body, token) => {
  return put(
    `${AUTH_BASE_URL}/auth/users/update/${id(userId)}`,
    token,
    body
  );
};

// Delete user

export async function removeUser(userId, token) {
  const result = await del(
    `${AUTH_BASE_URL}/auth/users/delete/${id(userId)}`,
    token
  );

  const stored = getStoredAuth();

  const possibleUserIds = [
    stored?.unique_id,
    stored?.user?.id,
    stored?.user?._id,
    stored?.user?.user_uid,
    stored?.user?.unique_id
  ];

  const isCurrentUser = possibleUserIds.some(
    value =>
      value != null &&
      String(value) === String(userId)
  );

  if (isCurrentUser) {
    clearStoredAuth();
  }

  return result;
}

// ============================================================
// 2. REPORT SYSTEM
// ============================================================

export const submitReport = (
  userId,
  { reason, description },
  token
) => {
  return post(
    `${REPORT_BASE_URL}/${id(userId)}`,
    token,
    {
      reason,
      description
    }
  );
};

export const viewMyReports = token => {
  return get(
    `${REPORT_BASE_URL}/my-reports`,
    token
  );
};

// ============================================================
// 3. FOLLOW SYSTEM
// ============================================================

// Send follow request

export async function sendFollowRequest(userId, token) {
  try {
    return await post(
      `${FOLLOW_BASE_URL}/request/${id(userId)}`,
      token
    );
  } catch (error) {
    if (
      error.status === 400 &&
      /already/i.test(error.data?.message || '')
    ) {
      return {
        success: true,
        alreadySent: true,
        message: error.data.message
      };
    }

    throw error;
  }
}

// Accept follow request

export const acceptFollowRequest = (requestId, token) => {
  return put(
    `${FOLLOW_BASE_URL}/accept/${id(requestId)}`,
    token
  );
};

// Reject follow request

export const rejectFollowRequest = (requestId, token) => {
  return del(
    `${FOLLOW_BASE_URL}/reject/${id(requestId)}`,
    token
  );
};

// Unfollow user

export const unfollowUser = (targetUserId, token) => {
  return del(
    `${FOLLOW_BASE_URL}/${id(targetUserId)}`,
    token
  );
};

// Pending follow requests

export async function viewPendingFollowRequests(token) {
  try {
    return await get(
      `${FOLLOW_BASE_URL}/requests`,
      token
    );
  } catch (error) {
    console.warn(
      'Unable to load follow requests:',
      error
    );

    return {
      success: false,
      requests: []
    };
  }
}

// View followers

export const viewFollowers = token => {
  return get(
    `${FOLLOW_BASE_URL}/followers/my`,
    token
  );
};

// View following

export const viewFollowing = token => {
  return get(
    `${FOLLOW_BASE_URL}/following/my`,
    token
  );
};

// Follow statistics

export const viewFollowStats = token => {
  return get(
    `${FOLLOW_BASE_URL}/stats/combine`,
    token
  );
};

// Check follow status

export const checkFollowStatus = (targetUserId, token) => {
  return get(
    `${FOLLOW_BASE_URL}/status/${id(targetUserId)}`,
    token
  );
};

// ============================================================
// 4. BLOCK SYSTEM
// ============================================================

export const blockUser = (targetUserId, token) => {
  return post(
    `${BLOCK_BASE_URL}/${id(targetUserId)}`,
    token
  );
};

export const unblockUser = (targetUserId, token) => {
  return del(
    `${BLOCK_BASE_URL}/${id(targetUserId)}`,
    token
  );
};

export const checkBlockStatus = (targetUserId, token) => {
  return get(
    `${BLOCK_BASE_URL}/status/${id(targetUserId)}`,
    token
  );
};

export const viewBlockedUsers = token => {
  return get(
    `${BLOCK_BASE_URL}/list`,
    token
  );
};

export const viewBlockedCount = token => {
  return get(
    `${BLOCK_BASE_URL}/count`,
    token
  );
};

// ============================================================
// 5. PRIVATE CHAT SYSTEM
// ============================================================

// View inbox

export const viewInbox = token => {
  return get(
    `${CHAT_BASE_URL}/inbox`,
    token
  );
};

// Start or retrieve existing chat

export const startOrGetChat = (receiverId, token) => {
  return post(
    `${CHAT_BASE_URL}/start/${id(receiverId)}`,
    token
  );
};

// Send message

export const sendChatMessage = (chatId, payload, token) => {
  return post(
    `${CHAT_BASE_URL}/${id(chatId)}/send`,
    token,
    payload
  );
};

// Send voice note

export const sendVoiceNote = (chatId, formData, token) => {
  return post(
    `${CHAT_BASE_URL}/${id(chatId)}/voice`,
    token,
    formData
  );
};

// Mark voice note as played

export const voiceNotePlayed = (messageId, token) => {
  return put(
    `${CHAT_BASE_URL}/message/${id(messageId)}/played`,
    token
  );
};

// User online status

export async function fetchUserOnlineStatus(userId, token) {
  try {
    return await get(
      `${CHAT_BASE_URL}/status/${id(userId)}`,
      token
    );
  } catch (error) {
    console.warn(
      'Unable to retrieve online status:',
      error
    );

    return {
      success: false,
      data: null
    };
  }
}

// Chat history

export const viewChatHistory = (
  chatId,
  token,
  limit = 50,
  offset = 0
) => {
  return get(
    `${CHAT_BASE_URL}/${id(chatId)}/messages?${query(limit, offset)}`,
    token
  );
};

// Mark chat as read

export const markChatAsRead = (chatId, token) => {
  return put(
    `${CHAT_BASE_URL}/${id(chatId)}/read`,
    token
  );
};

// React to message

export const reactToChatMessage = (
  messageId,
  emoji,
  token
) => {
  return put(
    `${CHAT_BASE_URL}/message/${id(messageId)}/react`,
    token,
    { emoji }
  );
};

// Edit message

export const editChatMessage = (
  messageId,
  content,
  token
) => {
  return put(
    `${CHAT_BASE_URL}/message/${id(messageId)}/edit`,
    token,
    { content }
  );
};

// Delete message
// Supports both:
// removeChatMessage(messageId, token, forEveryone)
// removeChatMessage(messageId, forEveryone, token)

export function removeChatMessage(messageId, arg2, arg3) {
  const token =
    typeof arg2 === 'boolean'
      ? arg3
      : arg2;

  const forEveryone =
    typeof arg2 === 'boolean'
      ? arg2
      : typeof arg3 === 'boolean'
        ? arg3
        : true;

  return del(
    `${CHAT_BASE_URL}/message/${id(messageId)}?forEveryone=${forEveryone}`,
    token
  );
}

// Pin message

export const pinChatMessage = (messageId, token) => {
  return put(
    `${CHAT_BASE_URL}/message/${id(messageId)}/pin`,
    token
  );
};

// Search chat messages

export const searchMessagesInChat = (
  chatId,
  searchQuery,
  token
) => {
  return get(
    `${CHAT_BASE_URL}/${id(chatId)}/search?q=${encodeURIComponent(searchQuery)}`,
    token
  );
};

// ============================================================
// 6. MOMENTS SYSTEM
// ============================================================

// Post moment

export const postMoment = (formData, token) => {
  return post(
    `${MOMENT_BASE_URL}/moments`,
    token,
    formData
  );
};

// View all moments

export const viewAllMoments = (
  token,
  limit = 20,
  offset = 0
) => {
  return get(
    `${MOMENT_BASE_URL}/moments?${query(limit, offset)}`,
    token
  );
};

// View user moments

export const viewUserMoments = (userId, token) => {
  return get(
    `${MOMENT_BASE_URL}/moments/user/${id(userId)}`,
    token
  );
};

// View specific moment

export const viewMomentById = (momentId, token) => {
  return get(
    `${MOMENT_BASE_URL}/moments/${id(momentId)}`,
    token
  );
};

// React to moment

export const reactToMoment = (
  momentId,
  reactionType,
  token
) => {
  return post(
    `${MOMENT_BASE_URL}/moments/${id(momentId)}/react`,
    token,
    {
      reaction_type: reactionType
    }
  );
};

// View moment reactions

export const viewMomentReactions = (momentId, token) => {
  return get(
    `${MOMENT_BASE_URL}/moments/${id(momentId)}/reactions`,
    token
  );
};

// Delete moment

export const removeMoment = (momentId, token) => {
  return del(
    `${MOMENT_BASE_URL}/moments/${id(momentId)}`,
    token
  );
};

// ============================================================
// 7. BANNER SYSTEM
// ============================================================

export const getActiveBanners = token => {
  return get(
    BANNER_BASE_URL,
    token
  );
};

// ============================================================
// 8. GROUP CHAT SYSTEM
// ============================================================

// Create group

export const createGroupChat = (formDataOrJson, token) => {
  return post(
    `${GROUP_BASE_URL}/create`,
    token,
    formDataOrJson
  );
};

// View my groups

export const viewMyGroups = token => {
  return get(
    `${GROUP_BASE_URL}/my-groups`,
    token
  );
};

// View group information

export const viewGroupInfo = (groupId, token) => {
  return get(
    `${GROUP_BASE_URL}/${id(groupId)}`,
    token
  );
};

// Update group information

export const updateGroupInfo = (
  groupId,
  formDataOrJson,
  token
) => {
  return put(
    `${GROUP_BASE_URL}/${id(groupId)}/update`,
    token,
    formDataOrJson
  );
};

// Add group members

export const addGroupMembers = (
  groupId,
  userIds,
  token
) => {
  return post(
    `${GROUP_BASE_URL}/${id(groupId)}/members`,
    token,
    {
      user_ids: userIds
    }
  );
};

// Remove group member

export const removeGroupMember = (
  groupId,
  userId,
  token
) => {
  return del(
    `${GROUP_BASE_URL}/${id(groupId)}/members/${id(userId)}`,
    token
  );
};

// Leave group

export const leaveGroup = (groupId, token) => {
  return post(
    `${GROUP_BASE_URL}/${id(groupId)}/leave`,
    token
  );
};

// Change group member role

export const changeGroupMemberRole = (
  groupId,
  userId,
  role,
  token
) => {
  return put(
    `${GROUP_BASE_URL}/${id(groupId)}/members/${id(userId)}/role`,
    token,
    { role }
  );
};

// Join group using invite code

export const joinGroupViaInvite = (inviteCode, token) => {
  return post(
    `${GROUP_BASE_URL}/join/${id(inviteCode)}`,
    token
  );
};

// Send group message

export const sendGroupMessage = (
  groupId,
  formDataOrJson,
  token
) => {
  return post(
    `${GROUP_BASE_URL}/${id(groupId)}/send`,
    token,
    formDataOrJson
  );
};

// View group message history

export const viewGroupHistory = (
  groupId,
  token,
  limit = 50,
  offset = 0
) => {
  return get(
    `${GROUP_BASE_URL}/${id(groupId)}/messages?${query(limit, offset)}`,
    token
  );
};

// Mark group messages as read

export const markGroupMessagesRead = (groupId, token) => {
  return put(
    `${GROUP_BASE_URL}/${id(groupId)}/read`,
    token
  );
};

// Search group messages

export const searchGroupMessages = (
  groupId,
  searchQuery,
  token
) => {
  return get(
    `${GROUP_BASE_URL}/${id(groupId)}/search?q=${encodeURIComponent(searchQuery)}`,
    token
  );
};

// React to group message

export const reactToGroupMessage = (
  messageId,
  emoji,
  token
) => {
  return put(
    `${GROUP_BASE_URL}/message/${id(messageId)}/react`,
    token,
    { emoji }
  );
};

// Edit group message

export const editGroupMessage = (
  messageId,
  content,
  token
) => {
  return put(
    `${GROUP_BASE_URL}/message/${id(messageId)}/edit`,
    token,
    { content }
  );
};

// Pin group message

export const pinGroupMessage = (messageId, token) => {
  return put(
    `${GROUP_BASE_URL}/message/${id(messageId)}/pin`,
    token
  );
};

// Delete group message

export const removeGroupMessage = (messageId, token) => {
  return del(
    `${GROUP_BASE_URL}/message/${id(messageId)}`,
    token
  );
};

// ==================== ROOMS APIs (/api/rooms) ====================

export const createRoomApi = (payload, token) => {
  return post(`${ROOM_BASE_URL}/create`, token, payload);
};

export const viewMyRoomsApi = (token) => {
  return get(`${ROOM_BASE_URL}/my-rooms`, token);
};

export const deleteRoomApi = (roomUid, token) => {
  return del(`${ROOM_BASE_URL}/delete/${id(roomUid)}`, token);
};

export const addRoomMemberApi = (roomUid, userId, token) => {
  return post(
    `${ROOM_BASE_URL}/${id(roomUid)}/members`,
    token,
    userId ? { user_id: userId } : {}
  );
};

export const removeRoomMemberApi = (roomUid, userId, token) => {
  return del(
    userId
      ? `${ROOM_BASE_URL}/${id(roomUid)}/members/${id(userId)}`
      : `${ROOM_BASE_URL}/${id(roomUid)}/members`,
    token
  );
};

async function patchRoom(url, payload, token) {
  const res = await fetch(url, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload || {}),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}

export const assignRoomGroupLeaderApi = (roomUid, targetUserId, token) => {
  return patchRoom(`${ROOM_BASE_URL}/${id(roomUid)}/group-leader`, { target_user_id: targetUserId }, token);
};

export const muteRoomMemberApi = (roomUid, targetUserId, token) => {
  return patchRoom(`${ROOM_BASE_URL}/${id(roomUid)}/mute-member`, { target_user_id: targetUserId }, token);
};

export const unmuteRoomMemberApi = (roomUid, targetUserId, token) => {
  return patchRoom(`${ROOM_BASE_URL}/${id(roomUid)}/unmute-member`, { target_user_id: targetUserId }, token);
};

export const viewAvailableRoomSeatsApi = (roomUid, token) => {
  return get(`${ROOM_BASE_URL}/${id(roomUid)}/seats/available`, token);
};

export const addRoomSeatsApi = (roomUid, seatsToAdd, token) => {
  return post(`${ROOM_BASE_URL}/${id(roomUid)}/seats`, token, { seats_to_add: seatsToAdd });
};

export const takeRoomSeatApi = (roomUid, seatNumber, token) => {
  return patchRoom(`${ROOM_BASE_URL}/${id(roomUid)}/seats/take`, { seat_number: seatNumber, seat_no: seatNumber }, token);
};
  
export const lockRoomSeatApi = (roomUid, seatNo, token) => {
  return patchRoom(`${ROOM_BASE_URL}/${id(roomUid)}/seats/lock`, { seat_no: seatNo }, token);
};

export const unlockRoomSeatApi = (roomUid, seatNo, token) => {
  return patchRoom(`${ROOM_BASE_URL}/${id(roomUid)}/seats/unlock`, { seat_no: seatNo }, token);
};

export const muteRoomSeatApi = (roomUid, seatNo, token) => {
  return patchRoom(`${ROOM_BASE_URL}/${id(roomUid)}/seats/mute`, { seat_no: seatNo }, token);
};

export const unmuteRoomSeatApi = (roomUid, seatNo, token) => {
  return patchRoom(`${ROOM_BASE_URL}/${id(roomUid)}/seats/unmute`, { seat_no: seatNo }, token);
};

export const kickMemberFromSeatApi = (roomUid, targetUserId, token) => {
  return patchRoom(`${ROOM_BASE_URL}/${id(roomUid)}/seats/kick`, { target_user_id: targetUserId }, token);
};

export const generateRoomPasswordApi = async (roomUid, token) => {
  const res = await fetch(`${ROOM_BASE_URL}/${id(roomUid)}/password`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
};

export const getRoomPasswordApi = (roomUid, token) => {
  return get(`${ROOM_BASE_URL}/${id(roomUid)}/password`, token);
};

// ==================== BANNERS, BLOCK LIST & REPORTS ====================

export const getAllBannersApi = (token) => {
  return get(`${BANNER_BASE_URL}/all-banners`, token);
};

export const getBlockedUsersApi = (token) => {
  return get(`${BLOCK_BASE_URL}/list`, token);
};

export const unblockUserApi = (userId, token) => {
  return del(`${BLOCK_BASE_URL}/${id(userId)}`, token);
};

export const getMyReportsApi = (token) => {
  return get(`${REPORT_BASE_URL}/my-reports`, token);
};

// ==================== ROOM LIVE CHAT & STAGE (/api/roomlive) ====================

export const viewRoomAudioStageApi = (roomUid, token) => {
  return get(`${ROOM_LIVE_BASE_URL}/${id(roomUid)}/stage`, token);
};

export const viewRoomChatHistoryApi = (roomUid, token) => {
  return get(`${ROOM_LIVE_BASE_URL}/${id(roomUid)}/messages`, token);
};

export const sendRoomMessageApi = (roomUid, payloadOrFormData, token) => {
  return post(`${ROOM_LIVE_BASE_URL}/${id(roomUid)}/send`, token, payloadOrFormData);
};

export const reactToRoomMessageApi = (roomUid, messageId, emoji, token) => {
  return put(`${ROOM_LIVE_BASE_URL}/${id(roomUid)}/message/${id(messageId)}/react`, token, { emoji });
};

export const pinRoomMessageApi = (roomUid, messageId, token) => {
  return put(`${ROOM_LIVE_BASE_URL}/${id(roomUid)}/message/${id(messageId)}/pin`, token);
};

export const removeRoomMessageApi = (roomUid, messageId, token) => {
  return del(`${ROOM_LIVE_BASE_URL}/${id(roomUid)}/message/${id(messageId)}`, token);
};

// ==================== GAME LIVE CHAT ====================

const GAME_LIVE_BASE_URL = ROOM_LIVE_BASE_URL.replace('/roomlive', '/gamelive');

export const getGameMessagesApi = (gameUid, token) => {
  return get(`${GAME_LIVE_BASE_URL}/${id(gameUid)}/messages`, token);
};

export const sendGameMessageApi = (gameUid, payloadOrFormData, token) => {
  return post(`${GAME_LIVE_BASE_URL}/${id(gameUid)}/send`, token, payloadOrFormData);
};

export const reactToGameMessageApi = (gameUid, messageId, emoji, token) => {
  return put(`${GAME_LIVE_BASE_URL}/${id(gameUid)}/message/${id(messageId)}/react`, token, { emoji });
};

export const pinGameMessageApi = (gameUid, messageId, token) => {
  return put(`${GAME_LIVE_BASE_URL}/${id(gameUid)}/message/${id(messageId)}/pin`, token);
};

export const removeGameMessageApi = (gameUid, messageId, token) => {
  return del(`${GAME_LIVE_BASE_URL}/${id(gameUid)}/message/${id(messageId)}`, token);
};

export const clearGameChatApi = (gameUid, token) => {
  return del(`${GAME_LIVE_BASE_URL}/${id(gameUid)}/clear`, token);
};

// ==================== MOMENT COMMENTS ====================

export const getMomentCommentsApi = (momentId, token) => {
  return get(`${MOMENT_BASE_URL}/moments/${id(momentId)}/comments`, token);
};

export const postMomentCommentApi = (momentId, content, token) => {
  return post(`${MOMENT_BASE_URL}/moments/${id(momentId)}/comments`, token, { content, comment: content });
};

export const deleteMomentCommentApi = (commentId, token) => {
  return del(`${MOMENT_BASE_URL}/moments/comments/${id(commentId)}`, token);
};

// ==================== ADMIN DASHBOARD (/api/admin) ====================

const ADMIN_BASE_URL = `${API_BASE_ROOT}/api/admin`;

export const adminGetAllReportsApi = (token, status = '') => {
  const qs = status ? `?status=${encodeURIComponent(status)}` : '';
  return get(`${ADMIN_BASE_URL}/report/all${qs}`, token);
};

export const adminGetUserReportStatusApi = (userId, token) => {
  return get(`${ADMIN_BASE_URL}/report/user-status/${id(userId)}`, token);
};

export const adminToggleUserBanApi = (userId, isBanned, token) => {
  return put(`${ADMIN_BASE_URL}/report/ban/${id(userId)}`, token, { is_banned: Boolean(isBanned) });
};

export const adminUpdateReportStatusApi = (reportId, payload, token) => {
  return put(`${ADMIN_BASE_URL}/report/status/${id(reportId)}`, token, payload);
};

export const adminDeleteReportApi = (reportId, token) => {
  return del(`${ADMIN_BASE_URL}/report/${id(reportId)}`, token);
};

export const adminGetAllUsersApi = (token) => {
  return get(`${ADMIN_BASE_URL}/auth/users`, token);
};

export const adminCreateBannerApi = (formData, token) => {
  return post(`${ADMIN_BASE_URL}/create-banner`, token, formData);
};

export const adminEditBannerApi = (bannerId, formData, token) => {
  return put(`${ADMIN_BASE_URL}/edit-banner/${id(bannerId)}`, token, formData);
};

export const adminDeleteBannerApi = (bannerId, token) => {
  return del(`${ADMIN_BASE_URL}/delete-banner/${id(bannerId)}`, token);
};

export const adminGetAllRoomsApi = (token) => {
  return get(`${ADMIN_BASE_URL}/room/allrooms`, token);
};

export const adminUpdateRoomApi = (roomUid, payload, token) => {
  return put(`${ADMIN_BASE_URL}/room/update/${id(roomUid)}`, token, payload);
};

export const adminDeleteRoomApi = (roomUid, token) => {
  return del(`${ADMIN_BASE_URL}/room/delete/${id(roomUid)}`, token);
};

// ==================== ADMIN PRODUCTS (/api/admin/products) ====================

export const adminGetAllProductsApi = (token, params = {}) => {
  const qs = new URLSearchParams();
  if (params.search) qs.set('search', params.search);
  if (params.category) qs.set('category', params.category);
  if (params.country) qs.set('country', params.country);
  if (params.product_type) qs.set('product_type', params.product_type);
  if (params.is_active !== undefined && params.is_active !== '') qs.set('is_active', String(params.is_active));
  if (params.limit) qs.set('limit', String(params.limit));
  if (params.offset) qs.set('offset', String(params.offset));
  const query = qs.toString() ? `?${qs.toString()}` : '';
  return get(`${ADMIN_BASE_URL}/products/all${query}`, token);
};

export const adminGetProductByUidApi = (productUid, token) => {
  return get(`${ADMIN_BASE_URL}/products/per/${id(productUid)}`, token);
};

export const adminCreateProductApi = (formData, token) => {
  return request(`${ADMIN_BASE_URL}/products/create`, {
    method: 'POST',
    token,
    body: formData,
    timeout: 120000
  });
};

export const adminUpdateProductApi = (productUid, formData, token) => {
  return request(`${ADMIN_BASE_URL}/products/update/${id(productUid)}`, {
    method: 'PUT',
    token,
    body: formData,
    timeout: 120000
  });
};

export const adminDeleteProductApi = (productUid, token) => {
  return del(`${ADMIN_BASE_URL}/products/delete/${id(productUid)}`, token);
};

// ==================== PUBLIC SHOP (/api/ecommerce) ====================

const ECOMMERCE_BASE_URL = `${API_BASE_ROOT}/api/products`;

export const getShopProductsApi = (token, params = {}) => {
  const qs = new URLSearchParams();
  if (params.search) qs.set('search', params.search);
  if (params.category) qs.set('category', params.category);
  if (params.country) qs.set('country', params.country);
  if (params.product_type) qs.set('product_type', params.product_type);
  qs.set('is_active', 'true');
  if (params.limit) qs.set('limit', String(params.limit));
  if (params.offset) qs.set('offset', String(params.offset));
  return get(`${ECOMMERCE_BASE_URL}/products/all?${qs.toString()}`, token);
};

export const getShopProductByUidApi = (productUid, token) => {
  return get(`${ECOMMERCE_BASE_URL}/products/per/${id(productUid)}`, token);
};

// ==================== CART & BUY NOW (/api/cart) ====================

const CART_BASE_URL = `${API_BASE_ROOT}/api/cart`;

export const addToCartApi = (product_id, quantity, currency, token) => {
  return post(`${CART_BASE_URL}/cart`, token, { product_id, quantity, currency });
};

export const getMyCartApi = (token) => {
  return get(`${CART_BASE_URL}/cart`, token);
};

export const updateCartItemQtyApi = (cartItemId, quantity, token) => {
  return put(`${CART_BASE_URL}/cart/${id(cartItemId)}`, token, { quantity });
};

export const removeCartItemApi = (cartItemId, token) => {
  return del(`${CART_BASE_URL}/cart/${id(cartItemId)}`, token);
};

export const clearMyCartApi = (token) => {
  return del(`${CART_BASE_URL}/cart`, token);
};

export const createBuyNowApi = (product_id, quantity, currency, token) => {
  return post(`${CART_BASE_URL}/buy-now`, token, { product_id, quantity, currency });
};

export const getBuyNowItemApi = (buyNowId, token) => {
  return get(`${CART_BASE_URL}/buy-now/${id(buyNowId)}`, token);
};

// ==================== ADMIN & TEAM AUTH (/api/adminteam) ====================

const ADMIN_TEAM_BASE_URL = `${API_BASE_ROOT}/api/adminteam`;

// Admin Auth (no OTP)
export const adminTeamSignupApi = ({ name, email, phone_number, password, confirm_password }) => {
  return post(`${ADMIN_TEAM_BASE_URL}/admin/signup`, null, {
    name,
    email: email || undefined,
    phone_number: phone_number || undefined,
    password,
    confirm_password
  });
};

export const adminTeamLoginApi = (identifier, password) => {
  return post(`${ADMIN_TEAM_BASE_URL}/admin/login`, null, {
    identifier,
    password
  });
};

export const getAdminTeamMeApi = (token) => {
  return get(`${ADMIN_TEAM_BASE_URL}/admin/me`, token);
};

// Team Auth (agent, support, management — requires admin approval)
export const teamSignupApi = (formData) => {
  return post(`${ADMIN_TEAM_BASE_URL}/team/signup`, null, formData);
};

export const teamLoginApi = (identifier, password) => {
  return post(`${ADMIN_TEAM_BASE_URL}/team/login`, null, {
    identifier,
    password
  });
};

export const getTeamMeApi = (token) => {
  return get(`${ADMIN_TEAM_BASE_URL}/team/me`, token);
};

// Admin Team Management
export const adminGetTeamMembersApi = (token, params = {}) => {
  const qs = new URLSearchParams();
  if (params.role) qs.set('role', String(params.role));
  if (params.approval_status) qs.set('approval_status', String(params.approval_status));
  const q = qs.toString() ? `?${qs.toString()}` : '';
  return get(`${ADMIN_TEAM_BASE_URL}/admin/team${q}`, token);
};

export const adminApproveRejectTeamApi = (memberId, status, rejection_reason, token) => {
  const payload = { status };
  if (rejection_reason) payload.rejection_reason = rejection_reason;
  return put(`${ADMIN_TEAM_BASE_URL}/admin/team/approval/${id(memberId)}`, token, payload);
};

export const adminDeleteTeamMemberApi = (memberId, token) => {
  return del(`${ADMIN_TEAM_BASE_URL}/admin/team/${id(memberId)}`, token);
};

// Admin change room role
export const adminChangeRoomRoleApi = (roomUid, room_role, token) => {
  return put(`${ADMIN_BASE_URL}/room/role/${id(roomUid)}`, token, { room_role });
};

// ==================== ADMIN AUTH & ROLE MANAGEMENT (/api/signuproute) ====================

const SIGNUP_BASE_URL = `${API_BASE_ROOT}/api/signuproute`;

export const sendAdminOtpApi = (phone_number) => {
  return post(`${SIGNUP_BASE_URL}/auth/admin/send-otp`, null, { phone_number });
};

export const registerAdminApi = (payload) => {
  return post(`${SIGNUP_BASE_URL}/auth/admin/register`, null, payload);
};

export const loginAdminOtpApi = (phone_number, otp) => {
  return post(`${SIGNUP_BASE_URL}/auth/admin/login`, null, { phone_number, otp });
};

export const adminChangeUserRoleApi = (userIdOrUid, role, token) => {
  return put(`${SIGNUP_BASE_URL}/auth/admin/users/role/${id(userIdOrUid)}`, token, { role });
};

export const adminGetUsersByRoleApi = (role, token) => {
  return get(`${SIGNUP_BASE_URL}/auth/admin/users/role/${encodeURIComponent(role)}`, token);
};

export const completeProfileApi = (payload, token) => {
  return put(`${SIGNUP_BASE_URL}/auth/users/complete-profile`, token, payload);
};

// ==================== BANK / COINS (2-STAGE: /api/admin/coin) ====================

// Stage 1: Coin Generation & Central Bank Deposit (no pricing here)
export const createBankCoinApi = ({ coin_type, coin, note, idempotency_key }, token) => {
  const payload = { coin_type, coin: Number(coin) };
  if (note) payload.note = note;
  if (idempotency_key) payload.idempotency_key = idempotency_key;
  return post(`${ADMIN_BASE_URL}/coin/create`, token, payload);
};

export const getAllBankEntriesApi = (token, params = {}) => {
  const qs = new URLSearchParams();
  if (params.user_id) qs.set('user_id', String(params.user_id));
  if (params.coin_type) qs.set('coin_type', String(params.coin_type));
  if (params.limit) qs.set('limit', String(params.limit));
  if (params.offset) qs.set('offset', String(params.offset));
  const q = qs.toString() ? `?${qs.toString()}` : '';
  return get(`${ADMIN_BASE_URL}/coins/all${q}`, token);
};

export const getCentralDepositApi = (token) => {
  return get(`${ADMIN_BASE_URL}/coin/deposit`, token);
};

export const getCentralDepositValuationApi = (currency = 'SAR', token) => {
  return get(`${ADMIN_BASE_URL}/coin/deposit/valuation?currency=${encodeURIComponent(currency)}`, token);
};

export const getBankTotalBalanceApi = (token) => getCentralDepositApi(token);

export const getBankEntriesByUserApi = (userId, token) => {
  return get(`${ADMIN_BASE_URL}/coin/per/user/${id(userId)}`, token);
};

export const getBankEntryByUidApi = (bankUid, token) => {
  return get(`${ADMIN_BASE_URL}/coin/${id(bankUid)}`, token);
};

export const updateBankEntryApi = (bankUid, payload, token) => {
  return put(`${ADMIN_BASE_URL}/coin/${id(bankUid)}`, token, payload);
};

export const deleteBankEntryApi = (bankUid, token) => {
  return del(`${ADMIN_BASE_URL}/coin/${id(bankUid)}`, token);
};

// Stage 2: Separate Coin Rates & History
export const setCoinRateApi = ({ coin_type, currency = 'SAR', rate_per_coin, note }, token) => {
  const payload = {
    coin_type,
    currency: String(currency || 'SAR').trim().toUpperCase(),
    rate_per_coin: Number(rate_per_coin),
  };
  if (note) payload.note = note;
  return post(`${ADMIN_BASE_URL}/coin/rates`, token, payload);
};

export const getActiveCoinRatesApi = (token, params = {}) => {
  const qs = new URLSearchParams();
  if (params.coin_type) qs.set('coin_type', String(params.coin_type));
  if (params.currency) qs.set('currency', String(params.currency));
  const q = qs.toString() ? `?${qs.toString()}` : '';
  return get(`${ADMIN_BASE_URL}/coin/rates${q}`, token);
};

export const getSingleActiveCoinRateApi = (coinType, currency = 'SAR', token) => {
  return get(`${ADMIN_BASE_URL}/coin/rates/${encodeURIComponent(coinType)}?currency=${encodeURIComponent(currency)}`, token);
};

export const getCoinRateHistoryApi = (token, params = {}) => {
  const qs = new URLSearchParams();
  if (params.coin_type) qs.set('coin_type', String(params.coin_type));
  if (params.currency) qs.set('currency', String(params.currency));
  if (params.limit) qs.set('limit', String(params.limit));
  if (params.offset) qs.set('offset', String(params.offset));
  const q = qs.toString() ? `?${qs.toString()}` : '';
  return get(`${ADMIN_BASE_URL}/coin/rates/history${q}`, token);
};

// Legacy alias kept so older imports don't break
export const getAgentMyCoinsApi = (token, userId) => {
  const uid = userId ?? getStoredAuth()?.user?.id ?? parseJwt(token || '')?.id;
  if (uid) {
    return get(`${ADMIN_BASE_URL}/coin/per/user/${id(uid)}`, token);
  }
  return get(`${API_BASE_ROOT}/api/bank/agent/my-coins`, token);
};

// ==================== USER PROFILE DETAILS (/api/userprofile) ====================

const USER_PROFILE_BASE_URL = `${API_BASE_ROOT}/api/userprofile`;

export const addUserDetailsApi = (payload, token) => {
  return post(`${USER_PROFILE_BASE_URL}/user-details`, token, payload);
};

export const getMyUserDetailsApi = (token) => {
  return get(`${USER_PROFILE_BASE_URL}/user-details/me`, token);
};

export const updateMyUserDetailsApi = (payload, token) => {
  return put(`${USER_PROFILE_BASE_URL}/user-details/me`, token, payload);
};

export const deleteMyUserDetailsApi = (token) => {
  return del(`${USER_PROFILE_BASE_URL}/user-details/me`, token);
};

// ============================================================
// ROOM VIDEO MP4 RESOLVER / DOWNLOADER (VPS yt-dlp)
// ============================================================

export const resolveRoomVideoApi = (url, token = null) => {
  return post(`${API_BASE_ROOT}/api/video/download`, token, { url });
};

// ============================================================
// END OF API CLIENT
// ============================================================
