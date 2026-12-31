/**
 * The blog's categories, in the order the buttons show.
 *
 * A post's category comes from WordPress when it has one of these names there
 * (any capitals). Older posts have none, so `posts` lists the WordPress post
 * ids sorted by hand (Dec 2026). A post in neither shows only under "All".
 */
export const BLOG_CATEGORIES: { slug: string; name: string; posts: number[] }[] = [
  {
    slug: "travel",
    name: "Travel",
    posts: [
      7091, 6764, 6456, 6414, 6376, 6319, 6255, 6215, 6132, 6117, 6096, 6076, 6069, 6036, 5883, 5868, 5866, 5840, 5827, 5789,
      5793, 5769, 5754, 5726, 5519, 5221, 5168, 5137, 5095, 5031, 4821, 3986, 3956, 3184, 3159, 3139, 3124, 3096, 3045, 3028,
      2990, 2418, 2218, 1958, 1843, 1827, 1797, 1772,
    ],
  },
  {
    slug: "talks",
    name: "Conferences & Talks",
    posts: [
      7067, 7052, 7051, 6964, 6628, 5283, 4974, 4263, 3826, 3810, 3802, 3490, 2969, 2827, 2768, 2745, 2686, 2234, 2195, 2106,
      1490, 864,
    ],
  },
  {
    slug: "learning",
    name: "Learning & Teaching",
    posts: [
      6897, 6750, 6712, 6563, 5954, 5523, 5334, 5217, 4955, 4595, 4486, 4018, 3916, 3871, 3762, 3585, 3478, 3445, 3434, 3411,
      3386, 3350, 3318, 3305, 3297, 3282, 3271, 3252, 3209, 3132, 3020, 2953, 2831, 2805, 2790, 2545, 2444, 2293, 2249, 2168,
      2146, 2113, 2048, 1508, 1506, 1488, 1407, 1342, 1361, 963, 822, 667, 611, 452, 431, 373, 325, 304, 242, 188,
      179, 161, 88,
    ],
  },
  {
    slug: "design",
    name: "Animation, Design & Technology",
    posts: [
      7034, 7011, 6924, 6815, 6437, 6359, 6178, 6019, 5543, 5277, 4428, 4272, 3797, 3494, 2972, 2721, 2638, 2570, 2479, 1715,
      1576, 1465, 1391, 1245, 248, 200, 98,
    ],
  },
  {
    slug: "arts",
    name: "Films, Arts & Culture",
    posts: [
      6977, 6918, 6733, 6475, 6421, 6160, 5969, 5951, 5929, 5925, 5471, 5309, 4989, 4917, 4883, 4784, 4770, 4762, 4571, 4532,
      4519, 4421, 4406, 4400, 4377, 4369, 4358, 4292, 4283, 4248, 4221, 4213, 4169, 4155, 4143, 4117, 4101, 4098, 4092, 4079,
      4032, 3606, 3556, 3507, 3472, 3448, 3192, 2960, 1662, 809,
    ],
  },
  {
    slug: "people",
    name: "Family & People",
    posts: [
      6879, 6788, 6548, 5714, 3911, 5612, 5477, 5458, 5402, 5379, 4801, 4687, 4232, 4122, 4040, 3499, 3404, 3395, 3308, 3261,
      3227, 3220, 3213, 3214, 3204, 2980, 2963, 2957, 2928, 2921, 2916, 2911, 2907, 2904, 2899, 2894, 2888, 2880, 2873, 2871,
      2867, 2862, 2853, 2850, 2809, 2802, 2786, 2783, 2777, 2773, 2757, 2730, 2352, 1850, 1725, 1697, 1330, 1179, 1081, 988,
      894, 741,
    ],
  },
  {
    slug: "reflections",
    name: "Experiences & Reflections",
    posts: [
      7123, 6865, 6847, 6835, 6811, 6739, 6576, 6461, 6191, 6147, 6121, 6006, 5974, 5675, 5618, 5570, 5507, 5494, 5401, 4949,
      4937, 4877, 4748, 4700, 4511, 4334, 4301, 4180, 3883, 3740, 3718, 3705, 3614, 3590, 3370, 3228, 2999, 2841, 2814, 281,
      8,
    ],
  },
];

const key = (name: string) => name.trim().toLowerCase().replace(/\s+/g, " ");
const byName = new Map(BLOG_CATEGORIES.map((c) => [key(c.name), c.slug]));
const byPost = new Map(BLOG_CATEGORIES.flatMap((c) => c.posts.map((id) => [id, c.slug] as const)));

/** The category slugs of a post: its WordPress ones first, else the saved one, else none. */
export function categoriesOf(postId: number, wordpressNames: string[]): string[] {
  const chosen = wordpressNames.map((name) => byName.get(key(name))).filter((slug) => slug !== undefined);
  if (chosen.length > 0) return chosen;
  const saved = byPost.get(postId);
  return saved ? [saved] : [];
}
