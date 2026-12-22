# Yuri Valença — Personal Portfolio

Welcome to my personal website. Here, I'll showcase some of my skills, ideas and projects. Feel free to explore and enjoy your time here!

Built with [Next.js](https://nextjs.org/), [TypeScript](https://www.typescriptlang.org/), [Emotion](https://emotion.sh/) and [TanStack Query](https://tanstack.com/query).

## Projects

### PokeGrid

A Pokémon-themed puzzle game inspired by [Pokedoku](https://pokedoku.com). Fill a 3x3 grid with Pokémon that match the types shown on each row and column — powered by [PokéAPI](https://pokeapi.co/).

### Screenlog

A movie and TV show explorer powered by the [TMDB API](https://developer.themoviedb.org/). Its highlight is the discover page: highly customizable filters (genres, certification, language, user score, minimum votes, runtime and release dates) kept in the URL, with infinite scroll and grid or list views. It also has multi-search across movies, shows and people, plus detail pages with cast, key crew, seasons with episodes and full filmographies.

## Running locally

1. Install the dependencies:

   ```bash
   npm install
   ```

2. Screenlog needs a TMDB API Read Access Token. Create a free account at [TMDB](https://www.themoviedb.org/settings/api), then add the token to a `.env` file at the project root:

   ```bash
   NEXT_PUBLIC_TMDB_TOKEN=your_read_access_token
   ```

3. Start the dev server and open [http://localhost:3000](http://localhost:3000):

   ```bash
   npm run dev
   ```

## Contributing

Before opening a pull request, please read the [Commit Style Guide](.github/commit_style_guide.md) to keep the commit history consistent.

## Author

[Yuri Valença](https://www.linkedin.com/in/yuri-valenca)
