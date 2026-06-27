import subprocess

def deploy():
    cmd = [
        "stellar", "contract", "deploy",
        "--wasm", r"c:\Project\stellar-hackathon\contracts\target\wasm32v1-none\release\escrow.wasm",
        "--source", "deployer2",
        "--network", "testnet",
        "--salt", "mysupersecretrentalv1"
    ]
    print(f"Running: {' '.join(cmd)}")
    result = subprocess.run(cmd, capture_output=True, text=True, shell=True)
    print("STDOUT:", result.stdout)
    print("STDERR:", result.stderr)

if __name__ == "__main__":
    deploy()
