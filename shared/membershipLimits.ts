// Centralized membership limits configuration
// Used by both frontend and backend to ensure consistency

export interface MembershipLimit {
  maxMembers: number;
  allowedRelationships: string[];
  description: string;
  cost: string;
}

export const MEMBERSHIP_LIMITS: Record<string, MembershipLimit> = {
  'single': {
    maxMembers: 0,
    allowedRelationships: [],
    description: 'Single membership does not allow family members',
    cost: '$49.99/month + $140 Crowd Share'
  },
  'single person': {
    maxMembers: 0,
    allowedRelationships: [],
    description: 'Single membership does not allow family members',
    cost: '$49.99/month + $140 Crowd Share'
  },
  'couple': {
    maxMembers: 1,
    allowedRelationships: ['spouse'],
    description: 'Couple membership allows 1 spouse',
    cost: '$49.99/member/month + $280 Crowd Share'
  },
  'family': {
    maxMembers: 999, // Unlimited
    allowedRelationships: ['spouse', 'child', 'dependent'],
    description: 'Family membership allows spouse and children',
    cost: '$49.99/member/month + $420 Crowd Share'
  },
  '55+': {
    maxMembers: 999, // Unlimited
    allowedRelationships: ['spouse', 'child', 'dependent'],
    description: '55+ membership allows spouse and children',
    cost: '$49.99/member/month + $280/member over 55'
  }
};

export function getMembershipLimits(membershipLevel: string): MembershipLimit {
  const level = membershipLevel?.toLowerCase() || 'single';
  return MEMBERSHIP_LIMITS[level] || {
    maxMembers: 0,
    allowedRelationships: [],
    description: 'Please contact support to add family members',
    cost: 'N/A'
  };
}
