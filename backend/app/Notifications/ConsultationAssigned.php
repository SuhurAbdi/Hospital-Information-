<?php

namespace App\Notifications;

use App\Models\Consultation;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ConsultationAssigned extends Notification
{
    use Queueable;

    public function __construct(
        public Consultation $consultation
    ) {
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toDatabase(object $notifiable): array
    {
        return [
            'type' => 'consultation_assigned',
            'consultation_id' => $this->consultation->id,
            'patient_id' => $this->consultation->patient_id,
            'patient_name' => $this->consultation->patient->name,
            'priority' => $this->consultation->priority,
            'message' => 'A new consultation has been assigned to you.',
        ];
    }
}

