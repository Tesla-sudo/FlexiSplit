
export enum RiskLevel {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH'
}

export interface LineItem {
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
}

export interface Invoice {
  invoice_id: string;
  business_name: string;
  customer_phone: string;
  currency: string;
  line_items: LineItem[];
  subtotal: number;
  tax: number;
  total_amount: number;
  deposit_paid: number;
  remaining_balance: number;
}

export interface InstallmentSchedule {
  due_date: string;
  amount: number;
  payment_link_payload: any;
  status: 'pending' | 'paid' | 'overdue';
}

export interface InstallmentPlan {
  duration_months: number;
  installment_amount: number;
  schedule: InstallmentSchedule[];
}

export interface RiskAssessment {
  risk_level: RiskLevel;
  risk_score: number;
  reasoning: string;
  recommendations: string;
}

export interface ComplianceControls {
  auto_reminder: boolean;
  late_fee_enabled: boolean;
  service_lock_enabled: boolean;
}

export interface FlexiSplitOutput {
  invoice: Invoice;
  installment_plan: InstallmentPlan;
  risk_assessment: RiskAssessment;
  compliance_controls: ComplianceControls;
  payhero_payloads: {
    deposit_payment_link: any;
    installment_links: any[];
  };
}

export interface AnalyticsData {
  totalSales: number;
  collectedAmount: number;
  outstandingBalance: number;
  riskDistribution: { name: string; value: number }[];
  monthlyCollections: { month: string; amount: number }[];
}

export interface CustomerCreditProfile {
  phone: string;
  reputation_score: number; // 0-100
  reliability_rate: number; // percentage
  plans_completed: number;
  active_plans: number;
  shared_merchants: number;
  late_payment_frequency: 'rare' | 'occasional' | 'frequent';
  avg_deposit_rate: number; // percentage
  total_lifetime_value: number;
  status: 'trusted' | 'observing' | 'restricted';
}
