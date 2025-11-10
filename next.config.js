module.exports = {
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://localhost/tender-horizon-suite-main/:path*' // forward to PHP
      }
    ];
  }
};