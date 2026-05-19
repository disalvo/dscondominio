<?php

namespace App\Http\Controllers;

use App\Http\Mail\Mail;
use App\Models\EmailLog;
use App\Models\FilaEmails;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Log;

class EmailsController extends Controller
{

    /**
     * CondominiosController constructor.
     */
    public function __construct()
    {
        parent::__construct();

        $this->middleware('auth:api');
    }

    /**
     * @return \Illuminate\Http\JsonResponse
     */
    public function index(Request $request)
    {
        try {
            if (!in_array($this->usuario->perfil, ['A'])) {
                return response()->json([]);
            }

            $referencia = \DateTime::createFromFormat('m/Y', $request->get('referencia'));

            $emails = EmailLog::select(
                    'id', 'de', 'para', 'assunto', 'origem', 'data_ultimo_status', 'data_envio',
                    'data_aberto', 'data_clicado', 'status'
                )
                ->whereYear('data_ultimo_status', '=', $referencia->format('Y'))
                ->whereMonth('data_ultimo_status', '=', $referencia->format('m'))
                ->orWhere(function($q) use ($referencia) {
                    $q->whereYear('data_ultimo_status', '=', $referencia->format('Y'))
                        ->whereMonth('data_ultimo_status', '=', $referencia->format('m'));
                })
                ->get();

            return response()->json($emails);
        } catch (\Exception $e) {
            return response()->json($e->getMessage(), 500);
        }
    }

    /**
     * @return \Illuminate\Http\JsonResponse
     */
    public function get($id)
    {
        try {
            $email = EmailLog::where('id', $id)->select('id', 'anexo', 'html', 'observacao')->first();

            return response()->json([
                'id' => $email->id,
                'anexo' => $email->anexo,
                'observacao' => $email->observacao,
                'html' => $email->emailHtml,
            ]);
        } catch (\Exception $e) {
            return response()->json($e->getMessage(), 500);
        }
    }

    public function test(Request $request)
    {
        try {
            if (!$this->usuario->isAdmin()) {
                return response()->make('', 403);
            }

            $dados = [
                'emails' => [$request->get('para')],
                'assunto' => $request->get('assunto'),
                'html' => $request->get('texto'),
                'canal' => 'test-email',
            ];

            if($request->file("files")) {
                /**
                 * @var UploadedFile $file
                 */
                $file = $request->file("files");
                $dados['files'][] = [
                    'filepath' => $file->getPathname(),
                    'filename' => $file->getClientOriginalName()
                ];
            }

            /*foreach(range(0,99) as $i) {
                $entity = new FilaEmails();
                $entity->de            = env('EMAIL_FROM');
                $entity->para          = $request->get('para');
                $entity->assunto       = $request->get('assunto');
                $entity->html          = Mail::encryptHtml($request->get('texto'));
                $entity->anexo         = json_encode([]);
                $entity->tag           = 'teste';
                $entity->enviado       = 0;
                $entity->object_id     = 0;
                $entity->save();
                //Mail::send($dados);
            }*/
            
            Mail::send($dados);

            return response()->make('');
        } catch (\Exception $e) {
            return response()->json($e->getMessage(), 500);
        }
    }

    public function webhookMailerSend(Request $request)
    {
        $headers = $request->headers->all();

        if(strpos(strtolower($headers['User-Agent']), 'mailersend') !== false && !is_null($headers['signature'])) {
            $activity = $request->all();
            $msgid = $activity['data']['email']['message']['id'];
            $de = $activity['data']['email']['from'];
            $para = $activity['data']['email']['recipient']['email'];
            $assunto = $activity['data']['email']['subject'];
            $status = $activity['type'];
            $dataStatus = new \DateTime($activity['data']['created_at']);
            $dataStatus->setTimeZone(new \DateTimeZone('America/Sao_Paulo'));

            $entity = EmailLog::where('msgid', $msgid)
                ->where('de', $de)
                ->where('para', $para)
                ->where('assunto', $assunto)
                ->first();

            if($entity) {
                if ($status === 'activity.delivered') {
                    $entity->data_envio = $dataStatus;
                }

                if ($status === 'activity.opened') {
                    $entity->data_aberto = $dataStatus;
                }

                if ($status === 'activity.clicked') {
                    $entity->data_clicado = $dataStatus;
                }

                $entity->status = EmailLog::getStatusMailerSendWebhook($status);
                $entity->save();
            }
        }
    }
    
    public function webhookOracleEmailDelivery(Request $request)
    {
        $headers = $request->headers->all();

        if(array_key_exists('x-oci-ns-messageid', $headers) && array_key_exists('x-oci-ns-topicname', $headers)) {
            $notification = $request->all();
            $email = $notification['data'];
            $msgid = $email['messageId'];
            $status = $email['action'];
            $dataStatus = new \DateTime($notification['time']);
            $dataStatus->setTimeZone(new \DateTimeZone('America/Sao_Paulo'));

            $entity = EmailLog::where('msgid', $msgid)->first();

            Log::info('Notificação recebida: MSG_ID= '.$msgid .' CONTENT= '.json_encode($email));

            if ($entity->status === 'erro') {
                return false;
            }

            if($entity) {
                if ($status === 'bounce') {
                    
                }

                if ($status === 'activity.delivered') {
                    $entity->data_envio = $dataStatus;
                }

                if ($status === 'activity.opened') {
                    $entity->data_aberto = $dataStatus;
                }

                if ($status === 'activity.clicked') {
                    $entity->data_clicado = $dataStatus;
                }

                $entity->status = EmailLog::getStatusMailerSendWebhook($status);
                $entity->save();
            }
        }
    }
}
