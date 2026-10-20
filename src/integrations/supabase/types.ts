export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      analytics_events: {
        Row: {
          anonymous_visitor_id: string | null
          campaign_id: string | null
          content_item_id: string | null
          created_at: string
          day_number: number | null
          device_category: string | null
          event_type: string
          id: string
          page_path: string | null
          platform: string | null
          qr_campaign_id: string | null
          referrer: string | null
          session_id: string | null
        }
        Insert: {
          anonymous_visitor_id?: string | null
          campaign_id?: string | null
          content_item_id?: string | null
          created_at?: string
          day_number?: number | null
          device_category?: string | null
          event_type: string
          id?: string
          page_path?: string | null
          platform?: string | null
          qr_campaign_id?: string | null
          referrer?: string | null
          session_id?: string | null
        }
        Update: {
          anonymous_visitor_id?: string | null
          campaign_id?: string | null
          content_item_id?: string | null
          created_at?: string
          day_number?: number | null
          device_category?: string | null
          event_type?: string
          id?: string
          page_path?: string | null
          platform?: string | null
          qr_campaign_id?: string | null
          referrer?: string | null
          session_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "analytics_events_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "analytics_events_content_item_id_fkey"
            columns: ["content_item_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "analytics_events_qr_campaign_id_fkey"
            columns: ["qr_campaign_id"]
            isOneToOne: false
            referencedRelation: "qr_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      campaigns: {
        Row: {
          actual_end_date: string | null
          actual_start_date: string | null
          created_at: string
          end_confirmed: boolean
          expected_start_date: string | null
          id: string
          name: string
          ramadan_length: number | null
          schedule_activated_at: string | null
          schedule_activated_by: string | null
          schedule_activated_by_email: string | null
          slug: string
          status: string
          timezone: string
          type: Database["public"]["Enums"]["campaign_type"]
          updated_at: string
        }
        Insert: {
          actual_end_date?: string | null
          actual_start_date?: string | null
          created_at?: string
          end_confirmed?: boolean
          expected_start_date?: string | null
          id?: string
          name: string
          ramadan_length?: number | null
          schedule_activated_at?: string | null
          schedule_activated_by?: string | null
          schedule_activated_by_email?: string | null
          slug: string
          status?: string
          timezone?: string
          type?: Database["public"]["Enums"]["campaign_type"]
          updated_at?: string
        }
        Update: {
          actual_end_date?: string | null
          actual_start_date?: string | null
          created_at?: string
          end_confirmed?: boolean
          expected_start_date?: string | null
          id?: string
          name?: string
          ramadan_length?: number | null
          schedule_activated_at?: string | null
          schedule_activated_by?: string | null
          schedule_activated_by_email?: string | null
          slug?: string
          status?: string
          timezone?: string
          type?: Database["public"]["Enums"]["campaign_type"]
          updated_at?: string
        }
        Relationships: []
      }
      content_items: {
        Row: {
          audio_enabled: boolean
          audio_source_url: string | null
          calendar_key: string | null
          campaign_id: string | null
          closing_prayer: string | null
          content_type: Database["public"]["Enums"]["content_type"]
          created_at: string
          day_number: number | null
          editorial_draft: boolean
          extra_verses: Json
          flap_message: string | null
          guided_opening: string | null
          id: string
          image_url: string | null
          needs_quran_source: boolean
          needs_religious_review: boolean
          publish_at: string | null
          quran_arabic: string | null
          quran_reference: string | null
          quran_source: string | null
          quran_translation: string | null
          reflection: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["content_status"]
          title: string
          topic_category: string | null
          updated_at: string
          youtube_url: string | null
        }
        Insert: {
          audio_enabled?: boolean
          audio_source_url?: string | null
          calendar_key?: string | null
          campaign_id?: string | null
          closing_prayer?: string | null
          content_type?: Database["public"]["Enums"]["content_type"]
          created_at?: string
          day_number?: number | null
          editorial_draft?: boolean
          extra_verses?: Json
          flap_message?: string | null
          guided_opening?: string | null
          id?: string
          image_url?: string | null
          needs_quran_source?: boolean
          needs_religious_review?: boolean
          publish_at?: string | null
          quran_arabic?: string | null
          quran_reference?: string | null
          quran_source?: string | null
          quran_translation?: string | null
          reflection?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["content_status"]
          title?: string
          topic_category?: string | null
          updated_at?: string
          youtube_url?: string | null
        }
        Update: {
          audio_enabled?: boolean
          audio_source_url?: string | null
          calendar_key?: string | null
          campaign_id?: string | null
          closing_prayer?: string | null
          content_type?: Database["public"]["Enums"]["content_type"]
          created_at?: string
          day_number?: number | null
          editorial_draft?: boolean
          extra_verses?: Json
          flap_message?: string | null
          guided_opening?: string | null
          id?: string
          image_url?: string | null
          needs_quran_source?: boolean
          needs_religious_review?: boolean
          publish_at?: string | null
          quran_arabic?: string | null
          quran_reference?: string | null
          quran_source?: string | null
          quran_translation?: string | null
          reflection?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["content_status"]
          title?: string
          topic_category?: string | null
          updated_at?: string
          youtube_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "content_items_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_items_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      content_reactions: {
        Row: {
          anonymous_visitor_id: string
          content_item_id: string
          created_at: string
          id: string
          reaction_type: string
        }
        Insert: {
          anonymous_visitor_id: string
          content_item_id: string
          created_at?: string
          id?: string
          reaction_type?: string
        }
        Update: {
          anonymous_visitor_id?: string
          content_item_id?: string
          created_at?: string
          id?: string
          reaction_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_reactions_content_item_id_fkey"
            columns: ["content_item_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_settings: {
        Row: {
          current_experience: string
          default_qr_slug: string
          id: boolean
          updated_at: string
        }
        Insert: {
          current_experience?: string
          default_qr_slug?: string
          id?: boolean
          updated_at?: string
        }
        Update: {
          current_experience?: string
          default_qr_slug?: string
          id?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          active: boolean
          created_at: string
          display_name: string | null
          email: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at: string
          user_id: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          display_name?: string | null
          email: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id: string
        }
        Update: {
          active?: boolean
          created_at?: string
          display_name?: string | null
          email?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      qr_campaigns: {
        Row: {
          active: boolean
          batch: string | null
          campaign_id: string | null
          created_at: string
          destination_path: string
          id: string
          is_primary: boolean
          name: string
          product: string | null
          retailer: string | null
          slug: string
          source: string | null
        }
        Insert: {
          active?: boolean
          batch?: string | null
          campaign_id?: string | null
          created_at?: string
          destination_path?: string
          id?: string
          is_primary?: boolean
          name: string
          product?: string | null
          retailer?: string | null
          slug: string
          source?: string | null
        }
        Update: {
          active?: boolean
          batch?: string | null
          campaign_id?: string | null
          created_at?: string
          destination_path?: string
          id?: string
          is_primary?: boolean
          name?: string
          product?: string | null
          retailer?: string | null
          slug?: string
          source?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "qr_campaigns_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      activate_allowlisted_admin: {
        Args: never
        Returns: Database["public"]["Enums"]["app_role"]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_active_staff: { Args: { _user_id: string }; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "content_manager" | "analyst"
      campaign_type: "ramadan" | "year_round"
      content_status: "draft" | "review" | "approved" | "published"
      content_type: "ramadan_day" | "daily"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "content_manager", "analyst"],
      campaign_type: ["ramadan", "year_round"],
      content_status: ["draft", "review", "approved", "published"],
      content_type: ["ramadan_day", "daily"],
    },
  },
} as const
