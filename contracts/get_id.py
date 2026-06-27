import subprocess

def deploy():
    salt = "00000000000000000000000000000000000000000000000000000000000000a5"
    cmd = [
        "stellar", "contract", "deploy",
        "--wasm", r"c:\Project\stellar-hackathon\contracts\target\wasm32v1-none\release\escrow.wasm",
        "--source", "deployer2",
        "--network", "testnet",
        "--salt", salt
    ]
    result = subprocess.run(cmd, capture_output=True)
    out = result.stdout.decode('utf-8', 'ignore').strip()
    
    # Contract ID is usually a 56-char string starting with C
    import re
    ids = re.findall(r'C[A-Z0-9]{55}', out)
    if ids:
        print(f"FULL_ID_FOUND:{ids[0]}")
    else:
        print(f"FULL_ID_NOT_FOUND_IN_OUTPUT: {out}")

if __name__ == "__main__":
    deploy()
