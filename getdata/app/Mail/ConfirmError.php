<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ConfirmError extends Mailable
{
    use Queueable, SerializesModels;

    public $name;
    public $email;
    public $project;
    public $error;


    public function __construct($name, $email, $project, $error)
    {
        $this->name = $name;
        $this->email = $email;
        $this->project = $project;
        $this->error = $error;
    }

    public function build()
    {
        return $this->subject('Verify your email address')->view('emails.error_confirm');
    }
}


