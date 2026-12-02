<?php

namespace App\Notifications;

use App\Models\Consultation;
use App\Models\ConsultationMessage;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Notification;

class ConsultationMessageReceived extends Notification
{
    use Queueable;

    protected $consultation;
    protected $consultationMessage;
    protected $sender;

    public function __construct(
        Consultation $consultation,
        ConsultationMessage $consultationMessage,
        $sender
    ) {
        $this->consultation = $consultation;
        $this->consultationMessage = $consultationMessage;
        $this->sender = $sender;
    }

    public function via($notifiable)
    {
        return ['database', 'broadcast'];
    }

    public function toDatabase($notifiable)
    {
        return $this->notificationData();
    }

    public function toBroadcast($notifiable)
    {
        return new BroadcastMessage(
            $this->notificationData()
        );
    }

    protected function notificationData()
    {
        return [
            'type' => 'consultation_message',

            'consultation_id' => $this->consultation->id,

            'consultation_message_id' =>
                $this->consultationMessage->id,

            'sender_id' => $this->sender->id,

            'sender_name' => $this->sender->name,

            'title' => 'New Consultation Message',

            'message' =>
                $this->sender->name .
                ' sent you a message regarding Consultation #' .
                $this->consultation->id,

            'status' => $this->consultation->status,
        ];
    }
}
