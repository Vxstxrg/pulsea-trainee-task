
export interface Plan {
	id: number;
	title: string;
	visits: number | null;
	days: number;
	price: number;
}

export interface Membership {
	planId: number;
	endDate: string;
	visitsLeft: number | null;
}

export interface Client {
	id: number;
	name: string;
	phone: string;
	membership: Membership | null;
	visits: string[];
}
