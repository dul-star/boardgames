# cap add android 뒤에 한 번 돌리는 앱 설정 (이름·방향·게임 분류·버전)
def sub(p,old,new):
    s=open(p).read()
    if new in s: return
    assert old in s,(p,old);open(p,'w').write(s.replace(old,new,1))
A='android/'
sub(A+'settings.gradle',"include ':app'","rootProject.name = 'hanpan'\ninclude ':app'")
sub(A+'app/src/main/AndroidManifest.xml','android:allowBackup="true"','android:allowBackup="true"\n        android:appCategory="game"')
sub(A+'app/build.gradle','versionName "1.0"','versionName "1.0.0"')
open(A+'app/src/main/java/com/bgcsterling/hanpan/MainActivity.java','w').write('''package com.bgcsterling.hanpan;

import android.content.pm.ActivityInfo;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // 작은 폰은 세로 고정, 600dp 이상(태블릿·폴드 안쪽)은 자유 회전
        if (getResources().getConfiguration().smallestScreenWidthDp < 600) {
            setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_PORTRAIT);
        } else {
            setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_FULL_USER);
        }
    }
}
''')
print('적용 완료')
# 아이콘 바탕색
p=A+'app/src/main/res/values/ic_launcher_background.xml';s=open(p).read().replace('#FFFFFF','#2A1E16');open(p,'w').write(s)
