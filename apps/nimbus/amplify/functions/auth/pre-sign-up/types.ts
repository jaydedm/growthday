export type GetUserProfileResponse = {
  displayName: string;
  owner: string;
  profileImage?: {
    cdnId?: string;
    url: string;
    height?: number | null;
    width?: number | null;
  } | null;
};

export type CreateUserProfileResponse = {
  createUserProfile?: Pick<GetUserProfileResponse, 'displayName' | 'owner'>;
};

export type UpdateUserProfileResponse = {
  updateUserProfile?: Pick<GetUserProfileResponse, 'displayName' | 'owner'>;
};

export type CreateUserProfileInput = Omit<GetUserProfileResponse, 'owner'>;

export type SetupCustomUuidInput = {
  userPoolId: string;
  username: string;
  customUuid: string;
};

export type SetupBrazeAttributesInput = {
  customUuid: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
};

export type SetupFirstpromoterAccountInput = {
  email: string;
  firstName: string;
  lastName: string;
  customUuid: string;
  userName: string;
  paypalEmail?: string | null;
  firstPromoterId?: string | null;
  referralCode?: string | null;
};

export type FirstpromoterUser = {
  id?: number;
  status?: string;
  cust_id?: string;
  email?: string;
  created_at?: string;
  temp_password?: string;
  default_promotion_id?: number;
  pref?: string;
  default_ref_id: string;
  note?: string;
  w8_form_url?: string;
  w9_form_url?: string;
  parent_promoter_id?: number;
  earnings_balance?: number;
  current_balance?: number;
  paid_balance?: number;
  auth_token?: string;
  profile: {
    id?: number;
    first_name?: string;
    last_name?: string;
    website?: string;
    company_name?: string;
    phone_number?: string;
    address?: string;
    vat_id?: string;
    country?: string;
    paypal_email?: string;
    avatar_url?: string;
    description?: string;
    social_accounts?: {
      twitter?: { url?: string };
      youtube?: { url?: string };
      facebook?: { url?: string };
      linkedin?: { url?: string };
      instagram?: { url?: string };
    };
  };
  promotions?: Array<{
    id?: number;
    status?: string;
    ref_id?: string;
    promo_code?: string;
    customer_promo_code?: string;
    target_reached_at?: string;
    promoter_id?: number;
    campaign_id?: number;
    referral_link?: string;
    current_offer?: string;
    current_referral_reward?: string;
    current_promotion_reward?: string;
    current_target_reward?: string;
    campaign_name?: string;
    hidden?: boolean;
    visitors_count?: number;
    leads_count?: number;
    customers_count?: number;
    refunds_count?: number;
    cancellations_count?: number;
    sales_count?: number;
    sales_total?: number;
    refunds_total?: number;
    active_customers_count?: number;
  }>;
};
