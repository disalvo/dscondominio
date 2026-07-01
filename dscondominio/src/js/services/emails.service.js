angular
    .module('app')
    .service('EmailsService', EmailsService);

    EmailsService.$injector = ['$http', '$q', '$cookies', 'config', BaseService];

    function EmailsService($http, $q, $cookies, config, BaseService) {
        return {
            GetList: GetList,
            Get: Get,
        };

        function GetList(Obj) {
            let URL = `${config.apiURL}/emails`;
            let deferred = $q.defer();
            return $http({
                url: URL,
                method: 'GET',
                params: Obj
            }).then(function (response) {
                return BaseService.response(response);
            }, function (response) {
                return BaseService.response(response);
            });
        }

        function Get(id) {
            let URL = `${config.apiURL}/emails/${id}`;
            let deferred = $q.defer();
            return $http({
                url: URL,
                method: 'GET'
            }).then(function (response) {
                return BaseService.response(response);
            }, function (response) {
                return BaseService.response(response);
            });
        }
    }
