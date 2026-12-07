
// ============================================================
// ClickNova Play / UADA - Centralized API Client
// ============================================================

// ==================== API CONFIGURATION ====================

// Toggle this to `false` to reconnect to the live backend server
export const USE_MOCK_BACKEND = true;

export const API_BASE_ROOT = 'https://72-61-235-208.sslip.io';

export const AUTH_BASE_URL = `${API_BASE_ROOT}/api/signuproute`;
export const REPORT_BASE_URL = `${API_BASE_ROOT}/api/report/report`;
export const FOLLOW_BASE_URL = `${API_BASE_ROOT}/api/follow`;
export const BLOCK_BASE_URL = `${API_BASE_ROOT}/api/blockroute`;
export const CHAT_BASE_URL = `${API_BASE_ROOT}/api/chatroute`;
export const MOMENT_BASE_URL = `${API_BASE_ROOT}/api/momentroute`;
export const BANNER_BASE_URL = `${API_BASE_ROOT}/api/banner`;
export const GROUP_BASE_URL = `${API_BASE_ROOT}/api/groupchat`;

export const AUTH_STORAGE_KEY = 'uada_auth_session';

// ==================== FRONTEND-ONLY MOCK BACKEND ====================
if (USE_MOCK_BACKEND && typeof window !== 'undefined' && !window.__uadaMockFetchInstalled) {
  window.__uadaMockFetchInstalled = true;
  const realFetch = window.fetch.bind(window);

  const mockUser = {
    id: 1,
    user_uid: 'G-100001-2026',
    unique_id: 'G-100001-2026',
    name: 'Ghazi (Test)',
    gender: 'male',
    age: 24,
    role: 'user',
    auth_provider: 'phone',
    profile_image: null,
  };

  const mockUsers = [
    mockUser,
    { id: 2, user_uid: 'G-269869-2026', name: 'Captain Alex', gender: 'male', age: 25, auth_provider: 'phone', profile_image: null },
    { id: 3, user_uid: 'G-455530-2026', name: 'Pro Gamer Maya', gender: 'female', age: 23, auth_provider: 'google', profile_image: null },
    { id: 4, user_uid: 'G-654621-2026', name: 'Sam Champion', gender: 'male', age: 24, auth_provider: 'apple', profile_image: null },
    { id: 5, user_uid: 'G-778899-2026', name: 'Luna Star', gender: 'female', age: 22, auth_provider: 'phone', profile_image: null },
  ];

  const mockGroups = [
    {
      group_id: 101,
      group_uid: 'GRP-101-2026',
      name: '🔥 TopTop Champions Squad',
      description: 'Official gaming team for voice lobbies and tournament matches',
      group_image: null,
      last_message: 'Ready for Ludo!',
      last_message_at: new Date().toISOString(),
      role: 'owner',
      unread_count: 1,
      member_count: 3,
      invite_code: 'mock101squad',
    },
    {
      group_id: 102,
      group_uid: 'GRP-102-2026',
      name: '🎲 Weekend Ludo Masters',
      description: 'Casual 4-player Ludo lounge',
      group_image: null,
      last_message: 'Join seat #2!',
      last_message_at: new Date().toISOString(),
      role: 'admin',
      unread_count: 0,
      member_count: 2,
      invite_code: 'mock102ludo',
    },
  ];

  const mockMessagesByGroup = {
    101: [
      { id: 1001, group_id: 101, sender_id: 2, sender_name: 'Captain Alex', message_type: 'text', content: 'Welcome to the squad! 🏆', created_at: new Date().toISOString() },
      { id: 1002, group_id: 101, sender_id: 3, sender_name: 'Pro Gamer Maya', message_type: 'text', content: 'Ready for Ludo!', created_at: new Date().toISOString() },
    ],
    102: [
      { id: 1003, group_id: 102, sender_id: 3, sender_name: 'Pro Gamer Maya', message_type: 'text', content: 'Join seat #2!', created_at: new Date().toISOString() },
    ],
  };

  const mockMoments = [
    {
      id: 501,
      user_id: 2,
      user_name: 'Captain Alex',
      user_uid: 'G-269869-2026',
      content: 'Just won 5 Ludo matches in a row! 🎲🔥',
      media_url: null,
      likes_count: 12,
      comments_count: 3,
      is_liked: false,
      created_at: new Date().toISOString(),
    },
    {
      id: 502,
      user_id: 3,
      user_name: 'Pro Gamer Maya',
      user_uid: 'G-455530-2026',
      content: 'Hosting a voice room tonight at 9 PM! Come join 🎙️',
      media_url: null,
      likes_count: 8,
      comments_count: 1,
      is_liked: true,
      created_at: new Date().toISOString(),
    },
  ];

  const jsonResponse = (data, status = 200) =>
    new Response(JSON.stringify(data), {
      status,
      headers: { 'Content-Type': 'application/json' },
    });

  window.fetch = async (input, init = {}) => {
    const url = typeof input === 'string' ? input : input?.url || '';
    if (!url.startsWith(API_BASE_ROOT)) {
      return realFetch(input, init);
    }

    const path = url.replace(API_BASE_ROOT, '').split('?')[0];
    const method = (init.method || 'GET').toUpperCase();

    // Auth
    if (path.includes('/auth/phone/send-otp')) return jsonResponse({ message: 'OTP sent', otp: '123456' });
    if (path.includes('/auth/phone/signup') || path.includes('/auth/login') || path.includes('/auth/social')) {
      return jsonResponse({ token: 'mock-jwt-token', unique_id: mockUser.unique_id, user: mockUser });
    }
    if (path.includes('/auth/users/me')) return jsonResponse({ user: mockUser });
    if (path.includes('/all_user')) return jsonResponse({ users: mockUsers });

    // Follow & Friends
    if (path.includes('/follow/following/my')) return jsonResponse({ following: [mockUsers[1], mockUsers[2]] });
    if (path.includes('/follow/followers/my')) return jsonResponse({ followers: [mockUsers[1], mockUsers[2]] });
    if (path.includes('/follow/requests')) return jsonResponse({ requests: [{ request_id: 99, id: 4, name: 'Sam Champion', profile_image: null }] });
    if (path.includes('/follow/')) return jsonResponse({ message: 'Success', success: true });

    // Direct Chat
    if (path.includes('/chatroute/inbox')) {
      return jsonResponse({
        chats: [
          { chat_id: 201, chat_uid: 'CHAT-201', player_id: 2, player_name: 'Captain Alex', last_message: 'Hey! Ready to play?', last_message_at: new Date().toISOString(), unread_count: 1 },
        ],
      });
    }
    if (path.includes('/chatroute/start')) return jsonResponse({ chat: { id: 201, chat_uid: 'CHAT-201' } });
    if (path.match(/\/chatroute\/\d+\/messages/)) {
      return jsonResponse({ messages: [{ id: 301, chat_id: 201, sender_id: 2, receiver_id: 1, message_type: 'text', content: 'Hey! Ready to play?', created_at: new Date().toISOString() }] });
    }
    if (path.match(/\/chatroute\/\d+\/send/)) {
      return jsonResponse({ data: { id: Date.now(), chat_id: 201, sender_id: 1, receiver_id: 2, message_type: 'text', content: 'Message sent (Mock)', created_at: new Date().toISOString() } }, 201);
    }

    // Group Chat
    if (path.includes('/groupchat/my-groups')) return jsonResponse({ count: mockGroups.length, groups: mockGroups });
    if (path.includes('/groupchat/create')) {
      const newG = { id: Date.now(), group_uid: `GRP-${Date.now()}`, name: 'New Mock Group', invite_code: 'mock999', member_count: 3 };
      mockGroups.unshift({ ...newG, group_id: newG.id, role: 'owner', unread_count: 0 });
      return jsonResponse({ message: 'Group created', group: newG }, 201);
    }
    if (path.match(/\/groupchat\/\d+\/messages/)) {
      const gid = Number(path.split('/')[3]);
      return jsonResponse({ messages: mockMessagesByGroup[gid] || [] });
    }
    if (path.match(/\/groupchat\/\d+\/send/)) {
      const gid = Number(path.split('/')[3]);
      const msg = { id: Date.now(), group_id: gid, sender_id: 1, sender_name: mockUser.name, message_type: 'text', content: 'Group message (Mock)', created_at: new Date().toISOString() };
      mockMessagesByGroup[gid] = [...(mockMessagesByGroup[gid] || []), msg];
      return jsonResponse({ data: msg }, 201);
    }
    if (path.match(/\/groupchat\/\d+$/) && method === 'GET') {
      return jsonResponse({ group: mockGroups[0], members: mockUsers.slice(0, 3).map((u, i) => ({ ...u, user_id: u.id, role: i === 0 ? 'owner' : i === 1 ? 'admin' : 'member' })) });
    }

    // Moments
    if (path.includes('/momentroute')) return jsonResponse({ moments: mockMoments, data: mockMoments[0], success: true });

    // Fallback
    return jsonResponse({ success: true, message: 'Mock response' });
  };
}

// ==================== IMAGE UTILITIES ====================

export function normalizeImageUrl(url) {
  if (typeof url !== 'string' || !url.trim()) {
    return null;
  }

  try {
    const parsed = new URL(
      url.trim(),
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

// ============================================================
// END OF API CLIENT
// ============================================================
