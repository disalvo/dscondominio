angular
    .module('app')
    .service('ReservasService', ReservasService);

    ReservasService.$injector = ['$http', '$q', '$cookies', 'config', 'BaseService'];

    function ReservasService($http, $q, $cookies, config, BaseService) {
        return {
            Get,
            GetById,
            Post,
            Put,
            BuscarDatasIndisponiveis,
            BuscarReservasPendentes,
            BuscarReservasMorador,
            GetUnidadesParaReservas,
            GetAdmList,
            GetReservasAguardandoVistoriaList,
            EnviarMensagem,
            EnviarVistoria,
            Setup,
        };

        function Get(Obj) {
            let URL = `${config.apiURL}/reservas`;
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

        function GetById(Obj) {
            let URL = `${config.apiURL}/reservas/${Obj}`;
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

        function GetAdmList(Obj) {
            let URL = `${config.apiURL}/reservas/listarAdm`;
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

        function GetReservasAguardandoVistoriaList(Obj) {
            let URL = `${config.apiURL}/reservas/listarAguardandoVistoria`;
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

        function BuscarDatasIndisponiveis(Obj) {
            let URL = `${config.apiURL}/reservas/buscarDatasIndisponiveis`;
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

        function BuscarReservasPendentes(Obj) {
            let URL = `${config.apiURL}/reservas/buscarReservasPendentes`;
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

        function BuscarReservasMorador(Obj) {
            let URL = `${config.apiURL}/reservas/buscarReservasMorador`;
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

        function Post(Obj) {
            let URL = `${config.apiURL}/reservas`;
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

        function Put(id, obj) {
            let URL = `${config.apiURL}/reservas/${id}`;
            let deferred = $q.defer();
            return $http({
                url: URL,
                method: 'PUT',
                data: obj
            }).then(function (response) {
                return BaseService.response(response);
            }, function (response) {
                return BaseService.response(response);
            });
        }

        function GetUnidadesParaReservas(Obj) {
            let URL = `${config.apiURL}/reservas/getUnidadesParaReservas`;
            let deferred = $q.defer();
            return $http({
                url: URL,
                method: 'GET',
                params: Obj
            }).then(function(response) {
                return BaseService.response(response);
            })
            .catch(function(err){
                return $q.reject(err.data);
            });
        }

        function EnviarMensagem(Obj) {
            return $http({
                url: `${config.apiURL}/reservas/enviarMensagem`,
                method: 'POST',
                data: Obj
            }).then(function (response) {
                return BaseService.response(response);
            }, function (response) {
                return BaseService.response(response);
            });
        }

        function EnviarVistoria(Obj) {
            return $http({
                url: `${config.apiURL}/reservas/enviarVistoria`,
                method: 'POST',
                data: Obj
            }).then(function (response) {
                return BaseService.response(response);
            }, function (response) {
                return BaseService.response(response);
            });
        }

        function Setup() {
            return $http({
                url: `${config.apiURL}/reservas/setup`,
                method: 'GET'
            }).then(function (response) {
                return BaseService.response(response);
            }, function (response) {
                return BaseService.response(response);
            });
        }
    }
