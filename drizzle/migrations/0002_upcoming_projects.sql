CREATE TABLE public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  location text NOT NULL,
  status_label text NOT NULL DEFAULT 'Details to be announced',
  summary text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  details jsonb NOT NULL DEFAULT '[]'::jsonb,
  highlights text[] NOT NULL DEFAULT '{}',
  image_url text,
  is_published boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT projects_slug_format CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND char_length(slug) <= 80),
  CONSTRAINT projects_slug_not_reserved CHECK (slug <> 'dharkot-ridge'),
  CONSTRAINT projects_name_length CHECK (char_length(btrim(name)) BETWEEN 2 AND 80),
  CONSTRAINT projects_location_length CHECK (char_length(btrim(location)) BETWEEN 2 AND 80),
  CONSTRAINT projects_status_length CHECK (char_length(status_label) <= 60),
  CONSTRAINT projects_summary_length CHECK (char_length(summary) <= 200),
  CONSTRAINT projects_description_length CHECK (char_length(description) <= 3000),
  CONSTRAINT projects_details_is_array CHECK (jsonb_typeof(details) = 'array'),
  CONSTRAINT projects_image_url_https CHECK (image_url IS NULL OR (image_url ~ '^https://[^\s"''<>]+$' AND char_length(image_url) <= 500))
);

CREATE INDEX projects_published_order_idx ON public.projects (is_published, sort_order, created_at);

GRANT SELECT ON public.projects TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.projects TO authenticated;
GRANT ALL ON public.projects TO service_role;

ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Visitors can read published projects" ON public.projects
  FOR SELECT TO anon USING (is_published);

CREATE POLICY "Signed-in users read published projects, admins read all" ON public.projects
  FOR SELECT TO authenticated
  USING (is_published OR (select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Admins can add projects" ON public.projects
  FOR INSERT TO authenticated
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Admins can edit projects" ON public.projects
  FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Admins can delete projects" ON public.projects
  FOR DELETE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));

INSERT INTO public.projects (slug, name, location, status_label, summary, description, details, sort_order) VALUES (
  'aurelia-villa-thanno',
  'Aurelia Villa – Thanno',
  'Thanno',
  'Details to be announced',
  'Discover the project in Thanno.',
  'Discover Aurelia Villa – Thanno. Contact Aarvana Estates for further information and project updates.',
  '[{"label":"Location","value":"Thanno"},{"label":"Project visuals","value":"To be announced"},{"label":"Configuration & areas","value":"To be announced"},{"label":"Amenities & plot details","value":"To be announced"},{"label":"Pricing & availability","value":"On enquiry"}]'::jsonb,
  1
);