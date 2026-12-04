/** The tools I use, as listed in the brief. `icon` is a Simple Icons slug; brands it doesn't carry show a neutral letter tile. */
export const stack = [
  {
    group: 'Languages',
    items: [
      { name: 'Python', icon: 'python' },
      { name: 'C', icon: 'c' },
      { name: 'C++', icon: 'cplusplus' },
      { name: 'C#', icon: null, tile: 'C#' },
      { name: 'Java', icon: null, tile: 'J' },
      { name: 'PHP', icon: 'php' },
      { name: 'Dart', icon: 'dart' },
    ],
  },
  {
    group: 'Databases',
    items: [
      { name: 'MySQL', icon: 'mysql' },
      { name: 'SQLite', icon: 'sqlite' },
      { name: 'Firebase', icon: 'firebase' },
    ],
  },
  {
    group: 'Frameworks',
    items: [
      { name: 'Laravel', icon: 'laravel' },
      { name: 'Flutter', icon: 'flutter' },
      { name: 'TensorFlow', icon: 'tensorflow' },
      { name: 'Keras', icon: 'keras' },
    ],
  },
  {
    group: 'AI tools',
    items: [
      { name: 'Claude Code', icon: 'claude' },
      { name: 'ChatGPT', icon: null, tile: 'GPT' },
      { name: 'Gemini', icon: 'googlegemini' },
    ],
  },
] as const;
