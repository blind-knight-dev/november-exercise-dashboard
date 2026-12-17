#!/usr/bin/env python3
"""가민 커넥트 토큰 만들기 (Dean님 PC에서 한 번만 실행).

- 이메일·비밀번호·인증 코드는 이 PC 화면에서만 입력합니다. 어디에도 저장하지 않습니다.
- 마지막에 화면에 나오는 한 줄(토큰)을 GitHub 저장소 Settings > Secrets and variables
  > Actions 의 GARMIN_TOKENS 비밀 값에 붙여 넣습니다. 이 한 줄은 계정 열쇠와 같으니
  메신저·메일·메모장에 남기지 마세요.

준비:  pip install "garminconnect==0.3.22"
실행:  python tools/garmin_token.py
"""
import getpass
import sys

try:
    from garminconnect import Garmin
except ImportError:
    sys.exit('먼저 설치하세요:  pip install "garminconnect==0.3.22"')


def main() -> None:
    email = input("가민 이메일: ").strip()
    password = getpass.getpass("가민 비밀번호(화면에 안 보임): ")
    api = Garmin(
        email,
        password,
        prompt_mfa=lambda: input("가민이 보낸 인증 코드(없으면 Enter): ").strip(),
    )
    api.login()
    del password
    token = api.client.dumps()
    print()
    print("아래 한 줄 전체를 GitHub 비밀 값 GARMIN_TOKENS 에 붙여 넣으세요.")
    print("붙여 넣은 뒤에는 이 창을 닫으세요.")
    print("-" * 60)
    print(token)
    print("-" * 60)


if __name__ == "__main__":
    main()
