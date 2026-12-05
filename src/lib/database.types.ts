export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      shopping_lists: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          items: Json;
          color: string;
          gradient_start_color: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          name: string;
          items?: Json;
          color?: string;
          gradient_start_color?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          items?: Json;
          color?: string;
          gradient_start_color?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      shopping_list_shares: {
        Row: {
          id: string;
          shopping_list_id: string;
          email: string;
          list_name: string;
          invited_by: string;
          accepted_by: string | null;
          accepted_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          shopping_list_id: string;
          email: string;
          list_name: string;
          invited_by?: string;
          accepted_by?: string | null;
          accepted_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          shopping_list_id?: string;
          email?: string;
          list_name?: string;
          invited_by?: string;
          accepted_by?: string | null;
          accepted_at?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      shopping_list_contacts: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          email: string;
          position: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          name: string;
          email: string;
          position?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          email?: string;
          position?: number;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      create_shopping_list: {
        Args: {
          p_color: string;
          p_gradient_start_color?: string;
          p_items: Json;
          p_name: string;
        };
        Returns: {
          color: string;
          created_at: string;
          gradient_start_color: string | null;
          id: string;
          items: Json;
          name: string;
          user_id: string;
        }[];
      };
      accept_shopping_list_invitation: {
        Args: {
          p_invitation_id: string;
        };
        Returns: undefined;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}
