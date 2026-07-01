<?php
/**
 * @category Console/Command
 * @package  App\Console\Commands
 */
namespace App\Console\Commands;

use App\Http\Mail\Mail;
use App\Models\FilaEmails;
use Exception;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\SMTP;

/**
 * Class TesteEnvioEmailCommand
 * @package App\Console\Commands
 */
class TesteEnvioEmailCommand extends Command
{
    /**
     * The console command name.
     *
     * @var string
     */
    protected $signature = "email:testeenvio";

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = "Faz teste de envio de emails";


    /**
     * Execute the console command.
     *
     * @return mixed
     */
    public function handle()
    {
        $mail = new PHPMailer(true);

        try {
            //Server settings
            $mail->SMTPDebug = SMTP::DEBUG_SERVER;                      //Enable verbose debug output
            $mail->isSMTP();                                            //Send using SMTP
            $mail->Host       = env('MAIL_HOST');                     //Set the SMTP server to send through
            $mail->SMTPAuth   = true;                                   //Enable SMTP authentication
            $mail->Username   = env('MAIL_USERNAME');                     //SMTP username
            $mail->Password   = env('MAIL_PASSWORD');                               //SMTP password
            $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;            //Enable implicit TLS encryption
            $mail->Port       = env('MAIL_PORT');                                    //TCP port to connect to; use 587 if you have set `SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS`

            //Recipients
            $mail->setFrom(env('EMAIL_FROM'), env('NOME_SISTEMA'));
            $mail->addAddress('disalvo.alexandre@gmail.com', 'Alexandre Di Salvo');     //Add a recipient

            //Content
            $mail->isHTML(true);                                  //Set email format to HTML
            $mail->Subject = 'Here is the subject';
            $mail->Body    = 'This is the HTML message body <b>in bold!</b>';
            $mail->AltBody = 'This is the body in plain text for non-HTML mail clients';

            $mail->send();
            echo 'Message has been sent';
        } catch (Exception $e) {
            echo "Message could not be sent. Mailer Error: {$mail->ErrorInfo}";
        }
    }
}
