comment on column public.site_settings.hero_video_path is 'DEPRECATED: replaced by hero_video_url';
alter table public.site_settings add column hero_video_url text
  check (hero_video_url is null or (char_length(hero_video_url) <= 500 and hero_video_url ~ '^https://[^\s"''<>]+$'));
alter table public.site_settings add constraint site_settings_video_mode_needs_url
  check (hero_mode <> 'video' or hero_video_url is not null);