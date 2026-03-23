export const ENDPOINTS = {
  auth: {
    user: '/user',
    profile: '/user/profile',
    password: '/user/password',
    avatar: '/user/profile/avatar',
    avatarRetrieve: '/user/profile/avatar/retrieve',
    permissions: '/user/permissions',
    updateName: '/user/update-name'
  },
  merchants: {
    list: '/admin/merchants',
    detail: (slug) => `/admin/merchants/${slug}`,
    storeInfo: (id) => `/admin/merchants/store-info/${id}`,
    toggleStatus: (id) => `/admin/merchants/toggle-status/${id}`,
    toggleActive: (slug) => `/admin/merchants/toggle-status/${slug}`,
    storeUpdateStatus: (slug) => `/admin/merchants/store-update-status/${slug}`,
    manualCreate: '/admin/merchant/manual-create',
    update: (slug) => `/admin/merchants/${slug}`,
    delete: (slug) => `/admin/merchants/${slug}`,
    restore: (id) => `/admin/merchants/${id}/restore`,
    servicesGroups: (uuid) => `/merchant/${uuid}/services-groups`,
    serviceGroupCreate: '/service-groups',
    serviceGroup: (id) => `/service-groups/${id}`,
    serviceItemCreate: '/services',
    serviceItem: (id) => `/services/${id}`,
    serviceFields: (lobId) => `/line-of-business/${lobId}/service-fields`,
    gallery: (uuid, type) => `/merchant/${uuid}/gallery/${type}`,
    galleryUpload: (uuid) => `/merchant/${uuid}/gallery`,
    galleryMedia: (uuid, mediaId) => `/merchant/${uuid}/gallery/${mediaId}`,
    requiredFields: (uuid) => `/merchant/${uuid}/required-fields`,
    notes: (slug) => `/admin/merchants/${slug}/notes`,
    noteDetail: (slug, id) => `/admin/merchants/${slug}/notes/${id}`,
    messages: (slug) => `/admin/merchants/${slug}/messages`,
    messageDetail: (slug, id) => `/admin/merchants/${slug}/messages/${id}`,
    messageMarkRead: (slug, id) => `/admin/merchants/${slug}/messages/${id}/mark-read`
  },
  ads: {
    list: '/ads',
    detail: (id) => `/ads/${id}`,
    update: (id) => `/ads/${id}`,
    destroy: (id) => `/ads/${id}`,
    updateStatus: (id) => `/ads/update-status/${id}`,
    updateFields: (id) => `/ads/${id}/update-fields`,
    saveProgress: (id) => `/ads/${id}/save-progress`,
    restore: (id) => `/ads/${id}/restore`,
    categories: '/ads-category'
  },
  campaigns: {
    list: '/campaigns',
    store: '/campaigns',
    detail: (id) => `/campaigns/${id}`,
    update: (id) => `/campaigns/${id}`,
    destroy: (id) => `/campaigns/${id}`,
    restore: (id) => `/campaigns/${id}/restore`,
    publish: (id) => `/campaigns/${id}/publish`,
    unpublish: (id) => `/campaigns/${id}/unpublish`,
    sync: (id) => `/campaigns/${id}/sync`,
    performance: (id) => `/campaigns/${id}/performance`
  },
  promotions: {
    list: '/promotions',
    store: '/promotions',
    detail: (id) => `/promotions/${id}`,
    update: (id) => `/promotions/${id}`,
    destroy: (uuid) => `/promotions/${uuid}`,
    restore: (id) => `/promotions/${id}/restore`,
    updateStatus: (id) => `/promotions/update-status/${id}`,
    draft: '/promotions/draft',
    updateDraft: (id) => `/promotions/draft/${id}`,
    coupons: (id) => `/promotions/${id}/coupons`,
    exportCoupons: (id) => `/promotions/${id}/coupons/export`,
    dropdown: '/promotions/for-dropdown'
  },
  customers: {
    list: '/customers',
    detail: (id) => `/customers/${id}`,
    suspend: (id) => `/customers/${id}/suspend`,
    unsuspend: (id) => `/customers/${id}/unsuspend`,
    remind: (id) => `/customers/${id}/remind`,
    notify: (id) => `/customers/${id}/notify`,
    activity: (id) => `/customers/${id}/activity`,
    preferences: (id) => `/customers/${id}/preferences`,
    export: '/customers/export',
    subscriptionStats: '/customer-subscription/statistics',
    subscriptionByCustomer: (id) => `/customer-subscription/customer/${id}`
  },
  users: {
    list: '/admin/users',
    detail: (id) => `/admin/users/${id}`,
    resetPassword: (id) => `/admin/users/reset-password/${id}`,
    assignRoles: (id) => `/admin/users/${id}/roles`
  },
  roles: {
    list: '/admin/roles',
    detail: (id) => `/admin/roles/${id}`
  },
  permissions: {
    groups: '/admin/permissions/groups'
  },
  business: {
    list: '/business-organizations',
    detail: (id) => `/business-organizations/${id}`,
    destroy: (id) => `/business-organizations/${id}`,
    toggleStatus: (id) => `/business-organizations/${id}/toggle-status`,
    merchants: (id) => `/business-organizations/${id}/merchants`
  },
  customerSegments: {
    list: '/customer-segments'
  },
  lob: {
    list: '/admin/line-of-business',
    detail: (id) => `/admin/line-of-business/${id}`,
    flatList: '/admin/line-of-business-list',
    publicList: '/public/line-of-business-list',
    fields: '/fields'
  },
  filters: {
    list: '/admin/general-filter',
    detail: (id) => `/admin/general-filter/${id}`,
    flatList: (id) => `/admin/general-filter-list/${id || ''}`
  },
  storeReviews: {
    list: '/admin/store-reviews',
    detail: (id) => `/admin/store-reviews/${id}`,
    comment: (id) => `/admin/store-reviews/${id}/comment`
  },
  bticketReviews: {
    byMerchant: (id) => `/bticket/get-reviews/${id}`,
    commonWords: (id) => `/bticket/reviews/${id}/get-most-common-word`
  },
  statistics: '/statistics',
  dashboard: {
    statistics: '/statistics',
    timeSeries: (granularity) => `/admin/dashboard/time-series?granularity=${granularity}`,
    actionQueue: '/admin/dashboard/action-queue',
    distribution: '/admin/dashboard/distribution',
    activity: '/admin/dashboard/activity',
    merchantStats: '/statistics',
    merchantPromotions: '/merchant/promotions',
    merchantAds: '/merchant/ads',
    merchantStoreReviews: '/merchant/store-reviews',
    merchantCalendar: '/merchant/calendar-events',
  },
  notifications: {
    list: '/notifications',
    unread: '/notifications/unread'
  },
  address: {
    countries: '/countries',
    provinces: '/provinces',
    cities: '/cities'
  },
  registration: {
    preRegister: '/merchant/pre-registration',
    checkRegNo: (no) => `/merchant/check-registration-number/${no}`,
    sendOtp: '/merchant/send-otp',
    verifyOtp: '/merchant/verify-otp',
    resetOtp: '/merchant/reset-otp',
    otpRateLimit: '/merchant/otp-rate-limit-status'
  },
  team: {
    list: '/merchant/user/list',
    invite: '/merchant/user/save',
    remove: (id) => `/merchant/user/${id}`,
    roles: '/merchant/user/roles',
    permissions: '/merchant/user/permissions'
  },
  memberships: '/public/memberships',
  merchantPortal: {
    ads: '/ads',
    promotions: '/promotions'
  },
  activityLogs: {
    list: '/admin/activity-logs',
    detail: (id) => `/admin/activity-logs/${id}`,
    forModel: (type, id) => `/admin/activity-logs/model/${type}/${id}`
  },
  accessTokens: {
    list: '/oauth/personal-access-tokens',
    create: '/oauth/personal-access-tokens',
    revoke: (id) => `/oauth/personal-access-tokens/${id}`
  },
  onboarding: {
    legalDocuments: '/merchant/store-information/legal-documents',
    billingAddress: '/merchant/billing-address',
    businessDetails: '/merchant/store-information/business-details',
    photoGallery: '/merchant/store-information/photo-gallery',
    signContract: '/merchant/signed-contract',
    storeInfo: '/merchant/store-information'
  }
}
