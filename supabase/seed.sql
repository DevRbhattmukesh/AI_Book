-- Seed: Dragon Adventure story template (15 pages)
INSERT INTO public.templates (
  slug,
  title,
  theme,
  age_band,
  page_count,
  is_active,
  cover_spec,
  page_specs,
  replacement_schema
) VALUES (
  'dragon-adventure',
  'The Dragon Adventure',
  'fantasy',
  '3-8',
  15,
  true,
  '{
    "layout": "full_bleed_image_with_title",
    "title_text": "{{hero_name}} and the Dragon",
    "image_prompt": "A brave child standing proudly beside a friendly smiling dragon, magical storybook cover art, warm golden lighting, children''s book illustration"
  }'::jsonb,
  '[
    {
      "page_number": 1,
      "scene_key": "introduction",
      "display_text": "Once upon a time, there was a brave little {{hero_name}}.",
      "image_prompt": "A brave cheerful child standing in a sunny village, warm storybook illustration, soft colors, children''s book art",
      "layout": "full_bleed_image_with_bottom_text"
    },
    {
      "page_number": 2,
      "scene_key": "loves_adventure",
      "display_text": "{{hero_name}} loved adventures more than anything.",
      "image_prompt": "A curious child looking at a map with excitement, backpack ready, storybook illustration, adventure theme",
      "layout": "full_bleed_image_with_bottom_text"
    },
    {
      "page_number": 3,
      "scene_key": "finds_egg",
      "display_text": "One day, {{hero_name}} found a tiny dragon egg.",
      "image_prompt": "A child discovering a glowing colorful egg nestled in soft grass, magical sparkles, wonder on their face, children''s book illustration",
      "layout": "full_bleed_image_with_bottom_text"
    },
    {
      "page_number": 4,
      "scene_key": "egg_hatches",
      "display_text": "The egg cracked… and out came a smiling dragon!",
      "image_prompt": "A tiny cute baby dragon hatching from a colorful egg, the child watching in amazement, magical sparkles, warm lighting, children''s book style",
      "layout": "full_bleed_image_with_bottom_text"
    },
    {
      "page_number": 5,
      "scene_key": "best_friends",
      "display_text": "They became best friends instantly.",
      "image_prompt": "A child hugging a small friendly dragon, both smiling warmly, meadow background, friendship, children''s book illustration",
      "layout": "full_bleed_image_with_bottom_text"
    },
    {
      "page_number": 6,
      "scene_key": "dragon_grows",
      "display_text": "Soon, the dragon grew big enough to fly.",
      "image_prompt": "A medium-sized friendly dragon stretching its wings for the first time, the child cheering, open field, sunset, children''s book art",
      "layout": "full_bleed_image_with_bottom_text"
    },
    {
      "page_number": 7,
      "scene_key": "lets_explore",
      "display_text": "\"Let''s explore the sky!\" {{hero_name}} said happily.",
      "image_prompt": "A child climbing onto the back of a friendly dragon, both looking up at the sky with excitement, magical clouds, children''s book illustration",
      "layout": "full_bleed_image_with_bottom_text"
    },
    {
      "page_number": 8,
      "scene_key": "fly_over_castles",
      "display_text": "They flew over castles and shining rivers.",
      "image_prompt": "A child riding a friendly dragon flying over fairy-tale castles and sparkling rivers, aerial view, magical landscape, children''s book illustration",
      "layout": "full_bleed_image_with_bottom_text"
    },
    {
      "page_number": 9,
      "scene_key": "race_through_clouds",
      "display_text": "They raced through clouds and laughed together.",
      "image_prompt": "A child and dragon playfully racing through fluffy white clouds, blue sky, joyful expressions, wind in hair, children''s book art",
      "layout": "full_bleed_image_with_bottom_text"
    },
    {
      "page_number": 10,
      "scene_key": "lost_bird",
      "display_text": "One day, they saw a lost baby bird.",
      "image_prompt": "A child on a dragon spotting a small sad baby bird sitting alone on a branch, compassionate scene, children''s book illustration",
      "layout": "full_bleed_image_with_bottom_text"
    },
    {
      "page_number": 11,
      "scene_key": "help_bird",
      "display_text": "Together, they helped it find its home.",
      "image_prompt": "A child gently holding a baby bird while riding the dragon, flying toward a nest in a tall tree, kindness theme, children''s book art",
      "layout": "full_bleed_image_with_bottom_text"
    },
    {
      "page_number": 12,
      "scene_key": "bird_happy",
      "display_text": "The bird chirped happily and flew away.",
      "image_prompt": "A happy baby bird reunited with its family in a nest, the child and dragon watching from nearby, warm sunlight, children''s book illustration",
      "layout": "full_bleed_image_with_bottom_text"
    },
    {
      "page_number": 13,
      "scene_key": "feeling_proud",
      "display_text": "{{hero_name}} smiled, feeling proud and kind.",
      "image_prompt": "A child sitting on the dragon''s back with a proud happy smile, golden hour lighting, peaceful meadow below, children''s book art",
      "layout": "full_bleed_image_with_bottom_text"
    },
    {
      "page_number": 14,
      "scene_key": "fly_home",
      "display_text": "As the sun set, they flew back home.",
      "image_prompt": "A child riding a dragon silhouetted against a beautiful sunset sky, flying toward a cozy village, warm colors, children''s book illustration",
      "layout": "full_bleed_image_with_bottom_text"
    },
    {
      "page_number": 15,
      "scene_key": "just_begun",
      "display_text": "And their magical adventures had just begun.",
      "image_prompt": "A child and dragon curled up together under stars, looking at a night sky full of possibilities, cozy ending, children''s book art",
      "layout": "full_bleed_image_with_bottom_text"
    }
  ]'::jsonb,
  '{"placeholders": ["hero_name"]}'::jsonb
);
