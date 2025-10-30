// Centralized membership limits configuration
// Used by both frontend and backend to ensure consistency

export interface MembershipLimit {
  maxMembers: number;
  allowedRelationships: string[];
  description: string;
  cost: string;
  maxMonthlyContribution: number;
  memberResponsibility: number;
}

export const MEMBERSHIP_LIMITS: Record<string, MembershipLimit> = {
  'basic': {
    maxMembers: 0,
    allowedRelationships: [],
    description: 'Single membership does not allow family members',
    cost: '$49.99/month + $140 Crowd Share',
    maxMonthlyContribution: 140.00,
    memberResponsibility: 500.00
  },
  'single': {
    maxMembers: 0,
    allowedRelationships: [],
    description: 'Single membership does not allow family members',
    cost: '$49.99/month + $140 Crowd Share',
    maxMonthlyContribution: 140.00,
    memberResponsibility: 500.00
  },
  'single person': {
    maxMembers: 0,
    allowedRelationships: [],
    description: 'Single membership does not allow family members',
    cost: '$49.99/month + $140 Crowd Share',
    maxMonthlyContribution: 140.00,
    memberResponsibility: 500.00
  },
  'couple': {
    maxMembers: 1,
    allowedRelationships: ['spouse'],
    description: 'Couple membership allows 1 spouse',
    cost: '$49.99/member/month + $280 Crowd Share',
    maxMonthlyContribution: 280.00,
    memberResponsibility: 500.00
  },
  'family': {
    maxMembers: 999, // Unlimited
    allowedRelationships: ['spouse', 'child', 'dependent'],
    description: 'Family membership allows spouse and children',
    cost: '$49.99/member/month + $420 Crowd Share',
    maxMonthlyContribution: 420.00,
    memberResponsibility: 500.00
  },
  '55+': {
    maxMembers: 999, // Unlimited
    allowedRelationships: ['spouse', 'child', 'dependent'],
    description: '55+ membership allows spouse and children',
    cost: '$49.99/member/month + $280/member over 55',
    maxMonthlyContribution: 280.00,
    memberResponsibility: 500.00
  }
};

export function getMembershipLimits(membershipLevel: string): MembershipLimit {
  const level = membershipLevel?.toLowerCase() || 'single';
  return MEMBERSHIP_LIMITS[level] || {
    maxMembers: 0,
    allowedRelationships: [],
    description: 'Please contact support to add family members',
    cost: 'N/A',
    maxMonthlyContribution: 0,
    memberResponsibility: 500.00
  };
}
