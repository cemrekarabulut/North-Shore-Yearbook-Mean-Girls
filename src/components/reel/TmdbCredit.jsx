export const tmdbMovieUrl = "https://www.themoviedb.org/movie/10625";

export function TmdbCredit() {
  return (
    <div className="tmdb-credit">
      <a href="https://www.themoviedb.org/">
        <img
          src={import.meta.env.BASE_URL + "media/tmdb-logo.svg"}
          alt="TMDB"
          width="66"
          height="48"
        />
      </a>
      <p>
        This product uses the TMDB API but is not endorsed or certified by TMDB.
      </p>
    </div>
  );
}
