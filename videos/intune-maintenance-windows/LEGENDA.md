Nem toda atualização tem de ser agora.

O Intune já tem Maintenance windows: escolhe quando o Windows Update pode descarregar, instalar e reiniciar os PCs da empresa.

Exemplo de plano semanal:
- Devices > Manage devices > Maintenance windows > Create policy
- Update action: Install and restart
- Repeat schedule: Weekly, domingo
- Start time: 23:00 (hora local do dispositivo)
- Duration: 4 horas

Atenção:
- Um deadline expirado ou uma expedited update podem atuar fora da janela
- O que começa dentro da janela pode terminar depois dela
- Requer Windows 11 24H2 com KB5077181 (build 26100.7840) ou posterior
- Teste primeiro num grupo piloto

Qual é a janela de manutenção na sua empresa?

Azure User Group Mozambique

#Intune #MicrosoftIntune #WindowsUpdate #Windows11 #EndpointManagement #AzureUserGroupMozambique

Fonte: https://learn.microsoft.com/intune/device-updates/maintenance-windows
