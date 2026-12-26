Ainda pede os logs ao utilizador? O Intune vai buscá-los por si.

1. Devices > All devices > escolha o PC
2. Collect diagnostics > Collect data
3. Minutos depois: Monitor > Device diagnostics > ... > Download

Recebe um zip com Event Viewer, logs do IntuneManagementExtension, dsregcmd /status, msinfo32 e muito mais, sem interromper o utilizador.

Bom saber:
- Até 25 PCs por ação em massa
- Cada recolha fica guardada 28 dias (máximo de 10 por dispositivo)
- Só em Windows da empresa, com o PC online
- Precisa da função Help Desk Operator, ou de uma personalizada com a permissão Remote tasks/Collect diagnostics

Guarde para o próximo ticket.

#Intune #MicrosoftIntune #EndpointManagement #Windows11 #SysAdmin

Fonte: https://learn.microsoft.com/intune/device-management/actions/collect-diagnostics
