angular
    .module('app')
    .service('CondominiosService', CondominiosService);

    CondominiosService.$injector = ['$http', '$q', '$cookies', 'config', 'BaseService'];

    function CondominiosService($http, $q, $cookies, config, BaseService) {
        return {
            GetList: GetList,
            Get: Get,
            Post: Post,
            Update: Update,
            Delete: Delete,
            GetSindicosAdms: GetSindicosAdms,
            GetSindicosAdmsCadastrados: GetSindicosAdmsCadastrados,
            PostSindicosAdms: PostSindicosAdms
        };

        function GetList(Obj) {
            let URL = `${config.apiURL}/condominios`;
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

        function Get(Obj) {
            let URL = `${config.apiURL}/condominios/${Obj}`;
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

        function Post(Obj) {
            let URL = `${config.apiURL}/condominios`;
            let deferred = $q.defer();
            return $http({
                url: URL,
                method: 'POST',
                data: Obj
            }).then(function (response) {
                return BaseService.response(response);
            }, function (response) {
                return BaseService.response(response);
            });
        }

        function Update(id, Obj) {
            let URL = `${config.apiURL}/condominios/${id}`;
            let deferred = $q.defer();
            return $http({
                url: URL,
                method: 'PUT',
                data: Obj
            }).then(function (response) {
                return BaseService.response(response);
            }, function (response) {
                return BaseService.response(response);
            });
        }

        function Delete(Obj) {
            let URL = `${config.apiURL}/condominios/${Obj}`;
            let deferred = $q.defer();
            return $http({
                url: URL,
                method: 'DELETE'
            }).then(function (response) {
                return BaseService.response(response);
            }, function (response) {
                return BaseService.response(response);
            });
        }

        function GetSindicosAdms(Obj) {
            let URL = `${config.apiURL}/condominios/sindicosAdms/${Obj}`;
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

        function GetSindicosAdmsCadastrados(Obj) {
            let URL = `${config.apiURL}/condominios/sindicosAdmsCadastrados/${Obj}`;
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

        function PostSindicosAdms(Obj) {
            let URL = `${config.apiURL}/condominios/salvarSindicosAdms`;
            let deferred = $q.defer();
            return $http({
                url: URL,
                method: 'POST',
                data: Obj
            }).then(function (response) {
                return BaseService.response(response);
            }, function (response) {
                return BaseService.response(response);
            });
        }
    }