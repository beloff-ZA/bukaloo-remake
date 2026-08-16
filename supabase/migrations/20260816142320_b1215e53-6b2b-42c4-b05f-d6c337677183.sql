-- Enums
CREATE TYPE public.app_role AS ENUM ('admin', 'content_manager', 'analyst');
CREATE TYPE public.campaign_type AS ENUM ('ramadan', 'year_round');
CREATE TYPE public.content_type AS ENUM ('ramadan_day', 'daily');
CREATE TYPE public.content_status AS ENUM ('draft', 'review', 'approved', 'published');

-- Shared updated_at trigger fn
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- =========================================================
-- profiles
-- =========================================================
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  display_name TEXT,
  role public.app_role NOT NULL DEFAULT 'analyst',
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Security definer role helpers (avoid recursive RLS)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE user_id = _user_id AND role = _role AND active = true
  );
$$;

CREATE OR REPLACE FUNCTION public.is_active_staff(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles WHERE user_id = _user_id AND active = true
  );
$$;

-- Profiles are never self-writable (no privilege escalation path).
CREATE POLICY "Staff can read own profile"
  ON public.profiles FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Admins can read all profiles"
  ON public.profiles FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert profiles"
  ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update profiles"
  ON public.profiles FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete profiles"
  ON public.profiles FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER profiles_set_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Allowlisted activation: only this email can self-provision an admin profile.
CREATE OR REPLACE FUNCTION public.activate_allowlisted_admin()
RETURNS public.app_role
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _uid UUID := auth.uid();
  _email TEXT;
  _role public.app_role;
BEGIN
  IF _uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT lower(u.email) INTO _email FROM auth.users u WHERE u.id = _uid;

  SELECT p.role INTO _role FROM public.profiles p WHERE p.user_id = _uid;
  IF _role IS NOT NULL THEN
    RETURN _role;
  END IF;

  IF _email IS DISTINCT FROM 'trevor@bu-ka.co.za' THEN
    RAISE EXCEPTION 'This email is not allowlisted for administrator access';
  END IF;

  INSERT INTO public.profiles (user_id, email, display_name, role, active)
  VALUES (_uid, _email, 'Trevor', 'admin', true)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN 'admin'::public.app_role;
END;
$$;

REVOKE ALL ON FUNCTION public.activate_allowlisted_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.activate_allowlisted_admin() TO authenticated;

-- =========================================================
-- campaigns
-- =========================================================
CREATE TABLE public.campaigns (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  type public.campaign_type NOT NULL DEFAULT 'ramadan',
  status TEXT NOT NULL DEFAULT 'active',
  timezone TEXT NOT NULL DEFAULT 'Africa/Johannesburg',
  expected_start_date DATE,
  actual_start_date DATE,
  actual_end_date DATE,
  end_confirmed BOOLEAN NOT NULL DEFAULT false,
  ramadan_length SMALLINT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.validate_campaign()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.ramadan_length IS NOT NULL AND NEW.ramadan_length NOT IN (29, 30) THEN
    RAISE EXCEPTION 'ramadan_length must be 29 or 30';
  END IF;
  IF NEW.actual_start_date IS NOT NULL AND NEW.actual_end_date IS NOT NULL
     AND NEW.actual_end_date < NEW.actual_start_date THEN
    RAISE EXCEPTION 'actual_end_date cannot be before actual_start_date';
  END IF;
  RETURN NEW;
END;
$$;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.campaigns TO authenticated;
GRANT ALL ON public.campaigns TO service_role;
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can read campaigns"
  ON public.campaigns FOR SELECT TO authenticated
  USING (public.is_active_staff(auth.uid()));

CREATE POLICY "Admins can insert campaigns"
  ON public.campaigns FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update campaigns"
  ON public.campaigns FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete campaigns"
  ON public.campaigns FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER campaigns_set_updated_at
  BEFORE UPDATE ON public.campaigns
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER campaigns_validate
  BEFORE INSERT OR UPDATE ON public.campaigns
  FOR EACH ROW EXECUTE FUNCTION public.validate_campaign();

-- =========================================================
-- content_items
-- =========================================================
CREATE TABLE public.content_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  campaign_id UUID REFERENCES public.campaigns(id) ON DELETE CASCADE,
  content_type public.content_type NOT NULL DEFAULT 'ramadan_day',
  day_number SMALLINT,
  calendar_key TEXT,
  title TEXT NOT NULL DEFAULT '',
  reflection TEXT,
  quran_arabic TEXT,
  quran_translation TEXT,
  quran_reference TEXT,
  extra_verses JSONB NOT NULL DEFAULT '[]'::jsonb,
  guided_opening TEXT,
  closing_prayer TEXT,
  image_url TEXT,
  audio_enabled BOOLEAN NOT NULL DEFAULT true,
  status public.content_status NOT NULL DEFAULT 'draft',
  publish_at TIMESTAMPTZ,
  reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX content_items_ramadan_day_uniq
  ON public.content_items (campaign_id, day_number)
  WHERE content_type = 'ramadan_day';
CREATE UNIQUE INDEX content_items_calendar_key_uniq
  ON public.content_items (calendar_key)
  WHERE content_type = 'daily';

GRANT SELECT ON public.content_items TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.content_items TO authenticated;
GRANT ALL ON public.content_items TO service_role;
ALTER TABLE public.content_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read approved content"
  ON public.content_items FOR SELECT TO anon
  USING (status IN ('approved', 'published'));

CREATE POLICY "Staff can read all content"
  ON public.content_items FOR SELECT TO authenticated
  USING (public.is_active_staff(auth.uid()));

CREATE POLICY "Content editors can insert content"
  ON public.content_items FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'content_manager'));

CREATE POLICY "Content editors can update content"
  ON public.content_items FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'content_manager'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'content_manager'));

CREATE POLICY "Admins can delete content"
  ON public.content_items FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER content_items_set_updated_at
  BEFORE UPDATE ON public.content_items
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- =========================================================
-- qr_campaigns
-- =========================================================
CREATE TABLE public.qr_campaigns (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  campaign_id UUID REFERENCES public.campaigns(id) ON DELETE SET NULL,
  source TEXT,
  product TEXT,
  retailer TEXT,
  batch TEXT,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.qr_campaigns TO authenticated;
GRANT ALL ON public.qr_campaigns TO service_role;
ALTER TABLE public.qr_campaigns ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can read qr campaigns"
  ON public.qr_campaigns FOR SELECT TO authenticated
  USING (public.is_active_staff(auth.uid()));

CREATE POLICY "Admins can manage qr campaigns"
  ON public.qr_campaigns FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- =========================================================
-- analytics_events
-- =========================================================
CREATE TABLE public.analytics_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  event_type TEXT NOT NULL,
  anonymous_visitor_id TEXT,
  session_id TEXT,
  qr_campaign_id UUID REFERENCES public.qr_campaigns(id) ON DELETE SET NULL,
  campaign_id UUID REFERENCES public.campaigns(id) ON DELETE SET NULL,
  content_item_id UUID REFERENCES public.content_items(id) ON DELETE SET NULL,
  day_number SMALLINT,
  page_path TEXT,
  device_category TEXT,
  referrer TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX analytics_events_created_at_idx ON public.analytics_events (created_at DESC);
CREATE INDEX analytics_events_type_idx ON public.analytics_events (event_type);

GRANT SELECT ON public.analytics_events TO authenticated;
GRANT ALL ON public.analytics_events TO service_role;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;

-- No anon access at all; inserts happen server-side with the service role.
CREATE POLICY "Staff can read analytics"
  ON public.analytics_events FOR SELECT TO authenticated
  USING (public.is_active_staff(auth.uid()));

-- =========================================================
-- platform_settings (singleton)
-- =========================================================
CREATE TABLE public.platform_settings (
  id BOOLEAN NOT NULL PRIMARY KEY DEFAULT true,
  current_experience TEXT NOT NULL DEFAULT 'ramadan',
  default_qr_slug TEXT NOT NULL DEFAULT 'buka-daily',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT platform_settings_singleton CHECK (id)
);

GRANT SELECT, INSERT, UPDATE ON public.platform_settings TO authenticated;
GRANT ALL ON public.platform_settings TO service_role;
ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can read platform settings"
  ON public.platform_settings FOR SELECT TO authenticated
  USING (public.is_active_staff(auth.uid()));

CREATE POLICY "Admins can manage platform settings"
  ON public.platform_settings FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER platform_settings_set_updated_at
  BEFORE UPDATE ON public.platform_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

INSERT INTO public.platform_settings (id) VALUES (true);

-- =========================================================
-- Seed campaign + QR code
-- =========================================================
INSERT INTO public.campaigns (name, slug, type, status, expected_start_date, ramadan_length)
VALUES ('Ramadan 2027', 'ramadan-2027', 'ramadan', 'active', DATE '2027-02-10', 30);

INSERT INTO public.qr_campaigns (slug, name, campaign_id, source, product, active)
SELECT 'buka-daily', 'Bu-ka Daily QR', c.id, 'pack', 'Ramadan calendar', true
FROM public.campaigns c WHERE c.slug = 'ramadan-2027';