(function() {
  'use strict';

  angular
    .module('app.home')
    .config(routeConfig);

  function routeConfig($stateProvider, $urlRouterProvider, $compileProvider) {
    $stateProvider
      .state('app.home', {
        url: '/inicio',
        templateUrl: 'www/app/home/home.html',
        controller: 'HomeController as vm'
      });
  }
})();
