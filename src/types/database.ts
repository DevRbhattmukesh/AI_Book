export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type BookStatus =
  | 'draft'
  | 'awaiting_auth'
  | 'submitted'
  | 'queued'
  | 'generating'
  | 'preview_ready'
  | 'payment_pending'
  | 'paid'
  | 'fulfilment_pending'
  | 'completed'
  | 'generation_failed'
  | 'cancelled'

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          role: 'parent' | 'admin'
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          avatar_url?: string | null
          role?: 'parent' | 'admin'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          avatar_url?: string | null
          role?: 'parent' | 'admin'
          created_at?: string
          updated_at?: string
        }
      }
      templates: {
        Row: {
          id: string
          slug: string
          title: string
          theme: string
          age_band: string | null
          page_count: number
          is_active: boolean
          cover_spec: Json
          page_specs: Json
          replacement_schema: Json
          demo_preview_path: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          slug: string
          title: string
          theme: string
          age_band?: string | null
          page_count: number
          is_active?: boolean
          cover_spec?: Json
          page_specs?: Json
          replacement_schema?: Json
          demo_preview_path?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          slug?: string
          title?: string
          theme?: string
          age_band?: string | null
          page_count?: number
          is_active?: boolean
          cover_spec?: Json
          page_specs?: Json
          replacement_schema?: Json
          demo_preview_path?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      books: {
        Row: {
          id: string
          user_id: string
          template_id: string | null
          draft_name: string | null
          child_name: string | null
          child_age: number | null
          style: 'cartoon' | 'realistic' | null
          status: 'draft' | 'awaiting_auth' | 'submitted' | 'queued' | 'generating' | 'preview_ready' | 'payment_pending' | 'paid' | 'fulfilment_pending' | 'completed' | 'generation_failed' | 'cancelled'
          wizard_step: number
          page_count: number | null
          consent_version: string | null
          consent_at: string | null
          consent_guardian_name: string | null
          consent_ip: string | null
          consent_user_agent: string | null
          preview_pdf_path: string | null
          final_pdf_path: string | null
          preview_ready_at: string | null
          submitted_at: string | null
          error_code: string | null
          error_message: string | null
          metadata: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          template_id?: string | null
          draft_name?: string | null
          child_name?: string | null
          child_age?: number | null
          style?: 'cartoon' | 'realistic' | null
          status?: 'draft' | 'awaiting_auth' | 'submitted' | 'queued' | 'generating' | 'preview_ready' | 'payment_pending' | 'paid' | 'fulfilment_pending' | 'completed' | 'generation_failed' | 'cancelled'
          wizard_step?: number
          page_count?: number | null
          consent_version?: string | null
          consent_at?: string | null
          consent_guardian_name?: string | null
          consent_ip?: string | null
          consent_user_agent?: string | null
          preview_pdf_path?: string | null
          final_pdf_path?: string | null
          preview_ready_at?: string | null
          submitted_at?: string | null
          error_code?: string | null
          error_message?: string | null
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          template_id?: string | null
          draft_name?: string | null
          child_name?: string | null
          child_age?: number | null
          style?: 'cartoon' | 'realistic' | null
          status?: 'draft' | 'awaiting_auth' | 'submitted' | 'queued' | 'generating' | 'preview_ready' | 'payment_pending' | 'paid' | 'fulfilment_pending' | 'completed' | 'generation_failed' | 'cancelled'
          wizard_step?: number
          page_count?: number | null
          consent_version?: string | null
          consent_at?: string | null
          consent_guardian_name?: string | null
          consent_ip?: string | null
          consent_user_agent?: string | null
          preview_pdf_path?: string | null
          final_pdf_path?: string | null
          preview_ready_at?: string | null
          submitted_at?: string | null
          error_code?: string | null
          error_message?: string | null
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
      }
      images: {
        Row: {
          id: string
          book_id: string
          owner_user_id: string
          image_kind: 'uploaded' | 'processed' | 'generated_page' | 'cover'
          input_role: 'front_face' | 'side_face' | 'full_body' | 'other' | null
          storage_path: string
          mime_type: string | null
          width: number | null
          height: number | null
          size_bytes: number | null
          sha256: string | null
          sort_order: number
          page_number: number | null
          status: 'uploaded' | 'validated' | 'rejected' | 'used' | 'generated'
          created_at: string
        }
        Insert: {
          id?: string
          book_id: string
          owner_user_id: string
          image_kind?: 'uploaded' | 'processed' | 'generated_page' | 'cover'
          input_role?: 'front_face' | 'side_face' | 'full_body' | 'other' | null
          storage_path: string
          mime_type?: string | null
          width?: number | null
          height?: number | null
          size_bytes?: number | null
          sha256?: string | null
          sort_order?: number
          page_number?: number | null
          status?: 'uploaded' | 'validated' | 'rejected' | 'used' | 'generated'
          created_at?: string
        }
        Update: {
          id?: string
          book_id?: string
          owner_user_id?: string
          image_kind?: 'uploaded' | 'processed' | 'generated_page' | 'cover'
          input_role?: 'front_face' | 'side_face' | 'full_body' | 'other' | null
          storage_path?: string
          mime_type?: string | null
          width?: number | null
          height?: number | null
          size_bytes?: number | null
          sha256?: string | null
          sort_order?: number
          page_number?: number | null
          status?: 'uploaded' | 'validated' | 'rejected' | 'used' | 'generated'
          created_at?: string
        }
      }
      orders: {
        Row: {
          id: string
          book_id: string
          user_id: string
          product_type: 'ebook' | 'hardcover'
          amount_paise: number
          currency: string
          payment_provider: 'razorpay'
          provider_order_id: string | null
          provider_payment_id: string | null
          payment_status: 'pending' | 'authorized' | 'paid' | 'failed' | 'refunded'
          fulfilment_status: 'none' | 'queued' | 'submitted_to_vendor' | 'accepted_by_vendor' | 'printing' | 'shipped' | 'delivered' | 'vendor_failed'
          shipping_name: string | null
          shipping_phone: string | null
          shipping_address_json: Json | null
          vendor_name: string | null
          vendor_job_id: string | null
          tracking_number: string | null
          paid_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          book_id: string
          user_id: string
          product_type: 'ebook' | 'hardcover'
          amount_paise: number
          currency?: string
          payment_provider?: 'razorpay'
          provider_order_id?: string | null
          provider_payment_id?: string | null
          payment_status?: 'pending' | 'authorized' | 'paid' | 'failed' | 'refunded'
          fulfilment_status?: 'none' | 'queued' | 'submitted_to_vendor' | 'accepted_by_vendor' | 'printing' | 'shipped' | 'delivered' | 'vendor_failed'
          shipping_name?: string | null
          shipping_phone?: string | null
          shipping_address_json?: Json | null
          vendor_name?: string | null
          vendor_job_id?: string | null
          tracking_number?: string | null
          paid_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          book_id?: string
          user_id?: string
          product_type?: 'ebook' | 'hardcover'
          amount_paise?: number
          currency?: string
          payment_provider?: 'razorpay'
          provider_order_id?: string | null
          provider_payment_id?: string | null
          payment_status?: 'pending' | 'authorized' | 'paid' | 'failed' | 'refunded'
          fulfilment_status?: 'none' | 'queued' | 'submitted_to_vendor' | 'accepted_by_vendor' | 'printing' | 'shipped' | 'delivered' | 'vendor_failed'
          shipping_name?: string | null
          shipping_phone?: string | null
          shipping_address_json?: Json | null
          vendor_name?: string | null
          vendor_job_id?: string | null
          tracking_number?: string | null
          paid_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      generation_jobs: {
        Row: {
          id: string
          book_id: string
          job_type: 'orchestrate_book' | 'generate_page' | 'compose_pdf'
          page_number: number | null
          status: 'pending' | 'processing' | 'completed' | 'failed'
          attempts: number
          max_attempts: number
          provider: string | null
          provider_request_id: string | null
          prompt_hash: string | null
          latency_ms: number | null
          output_path: string | null
          error_message: string | null
          started_at: string | null
          completed_at: string | null
          next_retry_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          book_id: string
          job_type: 'orchestrate_book' | 'generate_page' | 'compose_pdf'
          page_number?: number | null
          status?: 'pending' | 'processing' | 'completed' | 'failed'
          attempts?: number
          max_attempts?: number
          provider?: string | null
          provider_request_id?: string | null
          prompt_hash?: string | null
          latency_ms?: number | null
          output_path?: string | null
          error_message?: string | null
          started_at?: string | null
          completed_at?: string | null
          next_retry_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          book_id?: string
          job_type?: 'orchestrate_book' | 'generate_page' | 'compose_pdf'
          page_number?: number | null
          status?: 'pending' | 'processing' | 'completed' | 'failed'
          attempts?: number
          max_attempts?: number
          provider?: string | null
          provider_request_id?: string | null
          prompt_hash?: string | null
          latency_ms?: number | null
          output_path?: string | null
          error_message?: string | null
          started_at?: string | null
          completed_at?: string | null
          next_retry_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      webhook_events: {
        Row: {
          id: string
          provider: string
          provider_event_id: string
          event_type: string
          payload: Json
          signature_valid: boolean
          processed: boolean
          processing_result: string | null
          error_message: string | null
          created_at: string
        }
        Insert: {
          id?: string
          provider: string
          provider_event_id: string
          event_type: string
          payload: Json
          signature_valid?: boolean
          processed?: boolean
          processing_result?: string | null
          error_message?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          provider?: string
          provider_event_id?: string
          event_type?: string
          payload?: Json
          signature_valid?: boolean
          processed?: boolean
          processing_result?: string | null
          error_message?: string | null
          created_at?: string
        }
      }
    }
  }
}

