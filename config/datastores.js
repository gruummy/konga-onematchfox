module.exports.datastores = {
  'default' : buildDataStore()
};

function buildDataStore() {
  switch (process.env.DB_ADAPTER) {

    /**
     * PostgreSQL is another officially supported relational database.
     * http://en.wikipedia.org/wiki/PostgreSQL
     *
     * Run:
     * npm install sails-postgresql
     */
    case 'postgres': {
      let config = {
        adapter: 'sails-postgresql',
        database: process.env.DB_DATABASE ||'konga_database',
        password: process.env.DB_PASSWORD || 'kong',
        poolSize: process.env.DB_POOLSIZE || 10,
        ssl: process.env.DB_SSL ? true : false // If set, assume it's true
      }

      if (process.env.DB_URI)  {
        config.url = process.env.DB_URI
      } else {
        config.host = process.env.DB_HOST || 'localhost';
        config.user = process.env.DB_USER || 'kong';
        config.port = process.env.DB_PORT || 5432;

        // HACK ALERT! sails-postgresql has weird issues encoding the password
        // in the connection string. By explicitly setting the connection string
        // (without a password) we can enforce it to encode this correctly.
        // Related to https://github.com/balderdashy/sails/issues/7173
        // :exploding-head:
        config.url = `postgres://${config.user}@${config.host}:${config.port}/${config.database}`;
      }

      return config;
    }

    /**
     * MySQL is the world's most popular relational database.
     * http://en.wikipedia.org/wiki/MySQL
     *
     * Run:
     * npm install sails-mysql
     */
    case 'mysql': {
      let config = {
        adapter: 'sails-mysql',
        database: process.env.DB_DATABASE ||'konga_database',
        password: process.env.DB_PASSWORD || null,
      }

      if (process.env.DB_URI)  {
        config.url = process.env.DB_URI
      } else {
        config.host = process.env.DB_HOST || 'localhost';
        config.user = process.env.DB_USER || 'root';
        config.port = process.env.DB_PORT || 3306;
      }

      return config;
    }

    default: {
      /**
       * Local disk storage for DEVELOPMENT ONLY
       *
       * Installed by default.
       */
      return {
        adapter: 'sails-disk',
        filePath:  process.env.NODE_ENV == 'test' ? './.tmp/' : ( process.env.STORAGE_PATH || './kongadata/' ),
        fileName: process.env.NODE_ENV == 'test' ? 'localDiskDb.db' : 'konga.db'
      }
    }
  }
}
