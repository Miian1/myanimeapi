// AniList GraphQL Queries

// Basic Search Query
export const SEARCH_QUERY = `
  query ($search: String, $page: Int, $perPage: Int, $type: MediaType) {
    Page(page: $page, perPage: $perPage) {
      pageInfo {
        currentPage
        hasNextPage
        lastPage
        total
      }
      media(search: $search, type: $type, sort: SEARCH_MATCH) {
        id
        idMal
        title {
          romaji
          english
          native
          userPreferred
        }
        status
        coverImage {
          extraLarge
          large
          medium
          color
        }
        bannerImage
        popularity
        description
        averageScore
        genres
        episodes
        nextAiringEpisode {
          episode
          airingAt
          timeUntilAiring
        }
        format
        seasonYear
        season
        duration
        countryOfOrigin
        trailer {
          id
          site
          thumbnail
        }
        startDate {
          year
          month
          day
        }
        endDate {
          year
          month
          day
        }
      }
    }
  }
`;

// Advanced Search Query
export const ADVANCED_SEARCH_QUERY = `
  query (
    $search: String
    $page: Int
    $perPage: Int
    $type: MediaType
    $format: MediaFormat
    $sort: [MediaSort]
    $genres: [String]
    $id: Int
    $year: String
    $status: MediaStatus
    $season: MediaSeason
    $countryOfOrigin: CountryCode
  ) {
    Page(page: $page, perPage: $perPage) {
      pageInfo {
        currentPage
        hasNextPage
        lastPage
        total
      }
      media(
        search: $search
        type: $type
        format: $format
        sort: $sort
        genre_in: $genres
        id: $id
        startDate_like: $year
        status: $status
        season: $season
        countryOfOrigin: $countryOfOrigin
      ) {
        id
        idMal
        title {
          romaji
          english
          native
          userPreferred
        }
        status
        coverImage {
          extraLarge
          large
          medium
          color
        }
        bannerImage
        popularity
        description
        averageScore
        genres
        episodes
        chapters
        volumes
        nextAiringEpisode {
          episode
          airingAt
          timeUntilAiring
        }
        format
        seasonYear
        season
        duration
        countryOfOrigin
        trailer {
          id
          site
          thumbnail
        }
        startDate {
          year
          month
          day
        }
        endDate {
          year
          month
          day
        }
      }
    }
  }
`;

// Media Detail Query
export const MEDIA_DETAIL_QUERY = `
  query ($id: Int) {
    Media(id: $id) {
      id
      idMal
      title {
        romaji
        english
        native
        userPreferred
      }
      synonyms
      isLicensed
      isAdult
      countryOfOrigin
      status
      coverImage {
        extraLarge
        large
        medium
        color
      }
      bannerImage
      popularity
      description
      averageScore
      meanScore
      genres
      episodes
      chapters
      volumes
      duration
      season
      seasonYear
      format
      startDate {
        year
        month
        day
      }
      endDate {
        year
        month
        day
      }
      trailer {
        id
        site
        thumbnail
      }
      nextAiringEpisode {
        airingAt
        timeUntilAiring
        episode
      }
      studios {
        edges {
          node {
            name
            isAnimationStudio
          }
        }
      }
      externalLinks {
        site
        url
        type
      }
      recommendations(sort: RATING_DESC, page: 1, perPage: 10) {
        edges {
          node {
            mediaRecommendation {
              id
              idMal
              title {
                romaji
                english
                native
                userPreferred
              }
              status
              episodes
              chapters
              coverImage {
                extraLarge
                large
                medium
                color
              }
              bannerImage
              meanScore
              format
            }
          }
        }
      }
      characters(sort: ROLE, page: 1, perPage: 12) {
        edges {
          role
          node {
            id
            name {
              first
              last
              full
              native
              userPreferred
            }
            image {
              large
              medium
            }
          }
          voiceActors(language: JAPANESE) {
            id
            languageV2
            name {
              first
              last
              full
              native
              userPreferred
            }
            image {
              large
              medium
            }
          }
        }
      }
      relations {
        edges {
          relationType
          node {
            id
            idMal
            title {
              romaji
              english
              native
              userPreferred
            }
            status
            episodes
            chapters
            coverImage {
              extraLarge
              large
              medium
              color
            }
            bannerImage
            meanScore
            format
          }
        }
      }
      staff(sort: RELEVANCE, page: 1, perPage: 8) {
        edges {
          role
          node {
            id
            name {
              first
              last
              full
              native
              userPreferred
            }
            image {
              large
              medium
            }
          }
        }
      }
      tags {
        id
        name
        rank
        isMediaSpoiler
      }
      rankings {
        rank
        type
        context
        season
        year
      }
      stats {
        scoreDistribution {
          score
          amount
        }
        statusDistribution {
          status
          amount
        }
      }
    }
  }
`;

// Trending Query
export const TRENDING_QUERY = `
  query ($page: Int, $perPage: Int) {
    Page(page: $page, perPage: $perPage) {
      pageInfo {
        currentPage
        hasNextPage
        lastPage
        total
      }
      media(type: ANIME, sort: TRENDING_DESC) {
        id
        idMal
        title {
          romaji
          english
          native
          userPreferred
        }
        status
        coverImage {
          extraLarge
          large
          medium
          color
        }
        bannerImage
        description
        averageScore
        genres
        episodes
        format
        seasonYear
        duration
        trailer {
          id
          site
          thumbnail
        }
      }
    }
  }
`;

// Popular Query
export const POPULAR_QUERY = `
  query ($page: Int, $perPage: Int) {
    Page(page: $page, perPage: $perPage) {
      pageInfo {
        currentPage
        hasNextPage
        lastPage
        total
      }
      media(type: ANIME, sort: POPULARITY_DESC) {
        id
        idMal
        title {
          romaji
          english
          native
          userPreferred
        }
        status
        coverImage {
          extraLarge
          large
          medium
          color
        }
        bannerImage
        description
        averageScore
        genres
        episodes
        format
        seasonYear
        duration
        trailer {
          id
          site
          thumbnail
        }
      }
    }
  }
`;

// Airing Schedule Query
export const AIRING_SCHEDULE_QUERY = `
  query ($page: Int, $perPage: Int, $airingAt_greater: Int, $airingAt_lesser: Int, $notYetAired: Boolean) {
    Page(page: $page, perPage: $perPage) {
      pageInfo {
        currentPage
        hasNextPage
        lastPage
        total
      }
      airingSchedules(
        airingAt_greater: $airingAt_greater
        airingAt_lesser: $airingAt_lesser
        notYetAired: $notYetAired
        sort: TIME
      ) {
        id
        airingAt
        timeUntilAiring
        episode
        media {
          id
          idMal
          title {
            romaji
            english
            native
            userPreferred
          }
          countryOfOrigin
          coverImage {
            extraLarge
            large
            medium
            color
          }
          description
          bannerImage
          genres
          averageScore
          seasonYear
          format
        }
      }
    }
  }
`;

// Genre Query
export const GENRE_QUERY = `
  query ($genres: [String], $page: Int, $perPage: Int) {
    Page(page: $page, perPage: $perPage) {
      pageInfo {
        currentPage
        hasNextPage
        lastPage
        total
      }
      media(genre_in: $genres, type: ANIME, sort: POPULARITY_DESC) {
        id
        idMal
        title {
          romaji
          english
          native
          userPreferred
        }
        status
        coverImage {
          extraLarge
          large
          medium
          color
        }
        bannerImage
        description
        averageScore
        genres
        episodes
        format
        seasonYear
        duration
        trailer {
          id
          site
          thumbnail
        }
      }
    }
  }
`;

// Character Query
export const CHARACTER_QUERY = `
  query ($id: Int) {
    Character(id: $id) {
      id
      name {
        first
        last
        full
        native
        userPreferred
        alternative
        alternativeSpoiler
      }
      image {
        large
        medium
      }
      description
      gender
      dateOfBirth {
        year
        month
        day
      }
      bloodType
      age
      media {
        edges {
          characterRole
          node {
            id
            idMal
            title {
              romaji
              english
              native
              userPreferred
            }
            status
            episodes
            coverImage {
              extraLarge
              large
              medium
              color
            }
            averageScore
            startDate {
              year
            }
            format
          }
        }
      }
    }
  }
`;

// Staff Query
export const STAFF_QUERY = `
  query ($id: Int) {
    Staff(id: $id) {
      id
      name {
        first
        last
        full
        native
        userPreferred
      }
      image {
        large
        medium
      }
      description
      siteUrl
      staffMedia {
        edges {
          staffRole
          node {
            id
            title {
              romaji
              english
              native
              userPreferred
            }
            type
            coverImage {
              extraLarge
              large
              medium
              color
            }
          }
        }
      }
    }
  }
`;

// Site Statistics Query
export const SITE_STATISTICS_QUERY = `
  query {
    SiteStatistics {
      anime {
        nodes {
          count
        }
      }
    }
  }
`;

// Seasonal Query
export const SEASONAL_QUERY = `
  query ($season: MediaSeason, $seasonYear: Int, $page: Int, $perPage: Int, $sort: [MediaSort]) {
    Page(page: $page, perPage: $perPage) {
      pageInfo {
        currentPage
        hasNextPage
        lastPage
        total
      }
      media(season: $season, seasonYear: $seasonYear, type: ANIME, sort: $sort) {
        id
        idMal
        title {
          romaji
          english
          native
          userPreferred
        }
        status
        coverImage {
          extraLarge
          large
          medium
          color
        }
        bannerImage
        description
        averageScore
        genres
        episodes
        format
        seasonYear
        season
        duration
        nextAiringEpisode {
          episode
          airingAt
          timeUntilAiring
        }
        trailer {
          id
          site
          thumbnail
        }
      }
    }
  }
`;

// Recent Episodes Query (using Anify API style)
export const RECENT_EPISODES_QUERY = `
  query ($page: Int, $perPage: Int) {
    Page(page: $page, perPage: $perPage) {
      pageInfo {
        currentPage
        hasNextPage
        lastPage
        total
      }
      media(type: ANIME, status: RELEASING, sort: UPDATED_AT_DESC) {
        id
        idMal
        title {
          romaji
          english
          native
          userPreferred
        }
        coverImage {
          extraLarge
          large
          medium
          color
        }
        bannerImage
        averageScore
        genres
        episodes
        nextAiringEpisode {
          episode
          airingAt
          timeUntilAiring
        }
        format
        seasonYear
      }
    }
  }
`;
