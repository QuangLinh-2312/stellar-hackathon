import subprocess

def deploy():
    salt = "00000000000000000000000000000000000000000000000000000000000000ff"
    cmd = [
        "stellar", "contract", "deploy",
        "--wasm", r"c:\Project\stellar-hackathon\contracts\target\wasm32v1-none\release\escrow.wasm",
        "--source", "deployer2",
        "--network", "testnet",
        "--salt", salt
    ]
    result = subprocess.run(cmd, capture_output=True, shell=True)
    out = result.stdout.decode('utf-8', 'ignore').strip()
    err = result.stderr.decode('utf-8', 'ignore').strip()
    
    with open("final_id.txt", "w") as f:
        f.write(f"STDOUT: {out}\n")
        f.write(f"STDERR: {err}\n")

if __name__ == "__main__":
    deploy()
