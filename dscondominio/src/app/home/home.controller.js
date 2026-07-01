(function () {
    'use strict';

    angular.module('app.home')
        .controller('HomeController', HomeController);

    HomeController.$injector = ['$scope', '$cookies'];

    function HomeController($scope, $cookies) {

        let vm = this;

        vm.info = {};

        init();

        function init() {
            vm.info = {
                nome: $cookies.get("nome")
            };
        }
    }
})();