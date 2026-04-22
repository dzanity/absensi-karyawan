export declare class ActivityLog {
    id: number;
    user_id: number;
    user_email: string;
    action: string;
    entity: string;
    entity_id: number;
    old_data: any;
    new_data: any;
    created_at: Date;
}
